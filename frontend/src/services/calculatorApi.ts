import type {
    CalculateRequest,
    CalculateResponse,
    HealthResponse,
  } from '../types/calculator'
  
  const API_BASE_URL = (
    import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'
  ).replace(/\/+$/, '')
  
  const REQUEST_TIMEOUT = 10000
  
  async function apiRequest<T>(
    endpoint: string,
    options: RequestInit = {},
  ): Promise<T> {
    const controller = new AbortController()
  
    const timeoutId = setTimeout(() => {
      controller.abort()
    }, REQUEST_TIMEOUT)
  
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        signal: controller.signal,
      })
  
      const data = await response.json().catch(() => null)
  
      if (!response.ok) {
        const message =
          typeof data?.error === 'string'
            ? data.error
            : `Request failed with status ${response.status}`
  
        throw new Error(message)
      }
  
      if (data === null) {
        throw new Error('Invalid response from the server.')
      }
  
      return data as T
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('Request timed out. Please try again.')
      }
  
      if (error instanceof TypeError) {
        throw new Error(
          'Unable to connect to the calculator API. Please check your connection.',
        )
      }
  
      throw error
    } finally {
      clearTimeout(timeoutId)
    }
  }
  
  export async function calculate(
    request: CalculateRequest,
  ): Promise<CalculateResponse> {
    const response = await apiRequest<CalculateResponse>(
      '/api/calculate',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      },
    )
  
    if (typeof response.result !== 'number' ||
        !Number.isFinite(response.result)) {
      throw new Error('The server returned an invalid calculation result.')
    }
  
    return response
  }
  
  export async function checkHealth(): Promise<boolean> {
    try {
      const response = await apiRequest<HealthResponse>(
        '/api/health',
        { method: 'GET' },
      )
  
      return response.status === 'ok'
    } catch {
      return false
    }
  }
  