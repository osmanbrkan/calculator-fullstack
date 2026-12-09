import { act, renderHook } from '@testing-library/react'
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import { useApiHealth } from './useApiHealth'
import { checkHealth } from '../services/calculatorApi'

vi.mock('../services/calculatorApi', () => ({
  checkHealth: vi.fn(),
}))

const checkHealthMock = vi.mocked(checkHealth)

async function flushHealthCheck() {
  await act(async () => {
    await Promise.resolve()
  })
}

async function advanceTime(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms)
  })
}

describe('useApiHealth', () => {
  beforeEach(() => {
    vi.useFakeTimers()

    checkHealthMock.mockReset()
    checkHealthMock.mockResolvedValue(true)
  })

  it('starts with a checking status', async () => {
    let resolveCheck:
      | ((value: boolean) => void)
      | undefined

    checkHealthMock.mockImplementationOnce(
      () =>
        new Promise<boolean>((resolve) => {
          resolveCheck = resolve
        }),
    )

    const { result } = renderHook(
      () => useApiHealth(),
    )

    expect(result.current).toBe('checking')

    await act(async () => {
      resolveCheck?.(true)
    })

    expect(result.current).toBe('online')
  })

  it('checks the API immediately after mounting', async () => {
    renderHook(() => useApiHealth())

    await flushHealthCheck()

    expect(checkHealthMock).toHaveBeenCalledTimes(1)
  })

  it('reports online when the API is healthy', async () => {
    checkHealthMock.mockResolvedValue(true)

    const { result } = renderHook(
      () => useApiHealth(),
    )

    await flushHealthCheck()

    expect(result.current).toBe('online')
  })

  it('reports offline when the API is unavailable', async () => {
    checkHealthMock.mockResolvedValue(false)

    const { result } = renderHook(
      () => useApiHealth(),
    )

    await flushHealthCheck()

    expect(result.current).toBe('offline')
  })

  it('checks the API again after five seconds', async () => {
    renderHook(() => useApiHealth())

    await flushHealthCheck()

    expect(checkHealthMock).toHaveBeenCalledTimes(1)

    await advanceTime(5000)

    expect(checkHealthMock).toHaveBeenCalledTimes(2)
  })

  it('does not check again before the interval', async () => {
    renderHook(() => useApiHealth())

    await flushHealthCheck()

    await advanceTime(4999)

    expect(checkHealthMock).toHaveBeenCalledTimes(1)

    await advanceTime(1)

    expect(checkHealthMock).toHaveBeenCalledTimes(2)
  })

  it('detects when the API goes offline', async () => {
    checkHealthMock
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce(false)

    const { result } = renderHook(
      () => useApiHealth(),
    )

    await flushHealthCheck()

    expect(result.current).toBe('online')

    await advanceTime(5000)

    expect(result.current).toBe('offline')
  })

  it('automatically recovers when the API returns', async () => {
    checkHealthMock
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(true)

    const { result } = renderHook(
      () => useApiHealth(),
    )

    await flushHealthCheck()

    expect(result.current).toBe('offline')

    await advanceTime(5000)

    expect(result.current).toBe('online')
  })

  it('continues checking across multiple intervals', async () => {
    renderHook(() => useApiHealth())

    await flushHealthCheck()

    await advanceTime(15000)

    expect(checkHealthMock).toHaveBeenCalledTimes(4)
  })

  it('does not overlap pending health requests', async () => {
    let resolveCheck:
      | ((value: boolean) => void)
      | undefined

    checkHealthMock.mockImplementationOnce(
      () =>
        new Promise<boolean>((resolve) => {
          resolveCheck = resolve
        }),
    )

    const { result } = renderHook(
      () => useApiHealth(),
    )

    await advanceTime(15000)

    expect(checkHealthMock).toHaveBeenCalledTimes(1)
    expect(result.current).toBe('checking')

    await act(async () => {
      resolveCheck?.(true)
    })

    expect(result.current).toBe('online')

    await advanceTime(5000)

    expect(checkHealthMock).toHaveBeenCalledTimes(2)
  })

  it('stops polling after unmounting', async () => {
    const { unmount } = renderHook(
      () => useApiHealth(),
    )

    await flushHealthCheck()

    unmount()

    await advanceTime(20000)

    expect(checkHealthMock).toHaveBeenCalledTimes(1)
  })

  it('does not schedule another check after unmounting during a request', async () => {
    let resolveCheck:
      | ((value: boolean) => void)
      | undefined

    checkHealthMock.mockImplementationOnce(
      () =>
        new Promise<boolean>((resolve) => {
          resolveCheck = resolve
        }),
    )

    const { unmount } = renderHook(
      () => useApiHealth(),
    )

    unmount()

    await act(async () => {
      resolveCheck?.(true)
    })

    await advanceTime(20000)

    expect(checkHealthMock).toHaveBeenCalledTimes(1)
  })
})
