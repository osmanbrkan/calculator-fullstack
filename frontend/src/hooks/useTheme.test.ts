import { act, renderHook } from '@testing-library/react'
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import { useTheme } from './useTheme'

const STORAGE_KEY = 'forma-theme'

describe('useTheme', () => {
  afterEach(() => {
    delete document.documentElement.dataset.theme
  })

  it('uses light mode by default', () => {
    const { result } = renderHook(
      () => useTheme(),
    )

    expect(result.current.theme).toBe('light')
  })

  it('loads a saved light theme', () => {
    localStorage.setItem(
      STORAGE_KEY,
      'light',
    )

    const { result } = renderHook(
      () => useTheme(),
    )

    expect(result.current.theme).toBe('light')
  })

  it('loads a saved dark theme', () => {
    localStorage.setItem(
      STORAGE_KEY,
      'dark',
    )

    const { result } = renderHook(
      () => useTheme(),
    )

    expect(result.current.theme).toBe('dark')
  })

  it('falls back to light mode for invalid preferences', () => {
    localStorage.setItem(
      STORAGE_KEY,
      'invalid-theme',
    )

    const { result } = renderHook(
      () => useTheme(),
    )

    expect(result.current.theme).toBe('light')
  })

  it('toggles from light to dark mode', () => {
    const { result } = renderHook(
      () => useTheme(),
    )

    act(() => {
      result.current.toggleTheme()
    })

    expect(result.current.theme).toBe('dark')
  })

  it('toggles from dark to light mode', () => {
    localStorage.setItem(
      STORAGE_KEY,
      'dark',
    )

    const { result } = renderHook(
      () => useTheme(),
    )

    act(() => {
      result.current.toggleTheme()
    })

    expect(result.current.theme).toBe('light')
  })

  it('updates the document theme attribute', () => {
    const { result } = renderHook(
      () => useTheme(),
    )

    expect(
      document.documentElement.dataset.theme,
    ).toBe('light')

    act(() => {
      result.current.toggleTheme()
    })

    expect(
      document.documentElement.dataset.theme,
    ).toBe('dark')
  })

  it('persists theme changes in localStorage', () => {
    const { result } = renderHook(
      () => useTheme(),
    )

    act(() => {
      result.current.toggleTheme()
    })

    expect(
      localStorage.getItem(STORAGE_KEY),
    ).toBe('dark')

    act(() => {
      result.current.toggleTheme()
    })

    expect(
      localStorage.getItem(STORAGE_KEY),
    ).toBe('light')
  })

  it('preserves the theme after remounting', () => {
    const firstHook = renderHook(
      () => useTheme(),
    )

    act(() => {
      firstHook.result.current.toggleTheme()
    })

    firstHook.unmount()

    const secondHook = renderHook(
      () => useTheme(),
    )

    expect(
      secondHook.result.current.theme,
    ).toBe('dark')
  })

  it('handles unavailable localStorage reads', () => {
    vi.spyOn(
      Storage.prototype,
      'getItem',
    ).mockImplementation(() => {
      throw new Error('Storage unavailable')
    })

    const { result } = renderHook(
      () => useTheme(),
    )

    expect(result.current.theme).toBe('light')
  })

  it('allows theme changes when storage writes fail', () => {
    vi.spyOn(
      Storage.prototype,
      'setItem',
    ).mockImplementation(() => {
      throw new Error('Storage unavailable')
    })

    const { result } = renderHook(
      () => useTheme(),
    )

    act(() => {
      result.current.toggleTheme()
    })

    expect(result.current.theme).toBe('dark')

    expect(
      document.documentElement.dataset.theme,
    ).toBe('dark')
  })
})
