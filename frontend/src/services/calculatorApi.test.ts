import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
  } from 'vitest'
  
  import {
    calculate,
    checkHealth,
  } from './calculatorApi'
  
  const fetchMock = vi.fn()
  
  function mockResponse(
    data: unknown,
    status = 200,
  ) {
    fetchMock.mockResolvedValueOnce({
      ok: status >= 200 && status < 300,
      status,
      json: async () => data,
    })
  }
  
  describe('calculatorApi', () => {
    beforeEach(() => {
      fetchMock.mockReset()
      vi.stubGlobal('fetch', fetchMock)
    })
  
    describe('calculate', () => {
      it('sends a POST request to the calculation endpoint', async () => {
        mockResponse({ result: 20 })
  
        const request = {
          operation: 'add' as const,
          a: 12,
          b: 8,
        }
  
        await calculate(request)
  
        expect(fetchMock).toHaveBeenCalledTimes(1)
  
        expect(fetchMock).toHaveBeenCalledWith(
          expect.stringContaining('/api/calculate'),
          expect.objectContaining({
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(request),
            signal: expect.any(AbortSignal),
          }),
        )
      })
  
      it('returns a successful calculation result', async () => {
        mockResponse({ result: 20 })
  
        await expect(
          calculate({
            operation: 'add',
            a: 12,
            b: 8,
          }),
        ).resolves.toEqual({ result: 20 })
      })
  
      it('supports unary operations', async () => {
        mockResponse({ result: 9 })
  
        await expect(
          calculate({
            operation: 'sqrt',
            a: 81,
          }),
        ).resolves.toEqual({ result: 9 })
      })
  
      it('supports zero results', async () => {
        mockResponse({ result: 0 })
  
        await expect(
          calculate({
            operation: 'subtract',
            a: 5,
            b: 5,
          }),
        ).resolves.toEqual({ result: 0 })
      })
  
      it('supports negative results', async () => {
        mockResponse({ result: -5 })
  
        await expect(
          calculate({
            operation: 'subtract',
            a: 5,
            b: 10,
          }),
        ).resolves.toEqual({ result: -5 })
      })
  
      it('supports decimal results', async () => {
        mockResponse({ result: 0.5 })
  
        await expect(
          calculate({
            operation: 'divide',
            a: 1,
            b: 2,
          }),
        ).resolves.toEqual({ result: 0.5 })
      })
  
      it('propagates backend validation errors', async () => {
        mockResponse(
          {
            error: 'division by zero is not allowed',
          },
          400,
        )
  
        await expect(
          calculate({
            operation: 'divide',
            a: 10,
            b: 0,
          }),
        ).rejects.toThrow(
          'division by zero is not allowed',
        )
      })
  
      it('handles HTTP errors without an error message', async () => {
        mockResponse({}, 500)
  
        await expect(
          calculate({
            operation: 'add',
            a: 1,
            b: 2,
          }),
        ).rejects.toThrow(
          'Request failed with status 500',
        )
      })
  
      it('rejects invalid JSON responses', async () => {
        fetchMock.mockResolvedValueOnce({
          ok: true,
          status: 200,
          json: async () => {
            throw new SyntaxError('Invalid JSON')
          },
        })
  
        await expect(
          calculate({
            operation: 'add',
            a: 1,
            b: 2,
          }),
        ).rejects.toThrow('Invalid response')
      })
  
      it('rejects missing calculation results', async () => {
        mockResponse({})
  
        await expect(
          calculate({
            operation: 'add',
            a: 1,
            b: 2,
          }),
        ).rejects.toThrow(
          'invalid calculation result',
        )
      })
  
      it('rejects string calculation results', async () => {
        mockResponse({ result: '3' })
  
        await expect(
          calculate({
            operation: 'add',
            a: 1,
            b: 2,
          }),
        ).rejects.toThrow(
          'invalid calculation result',
        )
      })
  
      it.each([NaN, Infinity, -Infinity])(
        'rejects non-finite results: %s',
        async (value) => {
          mockResponse({ result: value })
  
          await expect(
            calculate({
              operation: 'power',
              a: 10,
              b: 400,
            }),
          ).rejects.toThrow(
            'invalid calculation result',
          )
        },
      )
  
      it('handles network failures', async () => {
        fetchMock.mockRejectedValueOnce(
          new TypeError('Failed to fetch'),
        )
  
        await expect(
          calculate({
            operation: 'add',
            a: 1,
            b: 2,
          }),
        ).rejects.toThrow('Unable to connect')
      })
  
      it('handles aborted requests', async () => {
        const error = new Error('Aborted')
        error.name = 'AbortError'
  
        fetchMock.mockRejectedValueOnce(error)
  
        await expect(
          calculate({
            operation: 'add',
            a: 1,
            b: 2,
          }),
        ).rejects.toThrow('Request timed out')
      })
  
      it('aborts requests after the configured timeout', async () => {
        vi.useFakeTimers()
  
        fetchMock.mockImplementationOnce(
          (
            _url: string,
            options: RequestInit,
          ) =>
            new Promise((_resolve, reject) => {
              options.signal?.addEventListener(
                'abort',
                () => {
                  const error = new Error('Aborted')
                  error.name = 'AbortError'
                  reject(error)
                },
                { once: true },
              )
            }),
        )
  
        const pending = calculate({
          operation: 'add',
          a: 1,
          b: 2,
        })
  
        const assertion = expect(
          pending,
        ).rejects.toThrow('Request timed out')
  
        await vi.advanceTimersByTimeAsync(10000)
  
        await assertion
      })
  
      it('propagates unexpected errors', async () => {
        fetchMock.mockRejectedValueOnce(
          new Error('Unexpected failure'),
        )
  
        await expect(
          calculate({
            operation: 'add',
            a: 1,
            b: 2,
          }),
        ).rejects.toThrow('Unexpected failure')
      })
    })
  
    describe('checkHealth', () => {
      it('returns true when the API is healthy', async () => {
        mockResponse({ status: 'ok' })
  
        await expect(checkHealth()).resolves.toBe(
          true,
        )
      })
  
      it('sends a GET request to the health endpoint', async () => {
        mockResponse({ status: 'ok' })
  
        await checkHealth()
  
        expect(fetchMock).toHaveBeenCalledWith(
          expect.stringContaining('/api/health'),
          expect.objectContaining({
            method: 'GET',
          }),
        )
      })
  
      it('returns false for an unhealthy status', async () => {
        mockResponse({ status: 'unhealthy' })
  
        await expect(checkHealth()).resolves.toBe(
          false,
        )
      })
  
      it('returns false for HTTP errors', async () => {
        mockResponse(
          { error: 'Service unavailable' },
          503,
        )
  
        await expect(checkHealth()).resolves.toBe(
          false,
        )
      })
  
      it('returns false for network failures', async () => {
        fetchMock.mockRejectedValueOnce(
          new TypeError('Failed to fetch'),
        )
  
        await expect(checkHealth()).resolves.toBe(
          false,
        )
      })
  
      it('returns false for invalid responses', async () => {
        mockResponse(null)
  
        await expect(checkHealth()).resolves.toBe(
          false,
        )
      })
    })
  })
  