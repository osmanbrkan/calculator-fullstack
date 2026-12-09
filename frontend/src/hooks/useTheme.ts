import { useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'

const THEME_STORAGE_KEY = 'forma-theme'

function getInitialTheme(): Theme {
  try {
    const savedTheme = localStorage.getItem(
      THEME_STORAGE_KEY,
    )

    if (
      savedTheme === 'light' ||
      savedTheme === 'dark'
    ) {
      return savedTheme
    }
  } catch {
    // Fall back to the default theme.
  }

  return 'light'
}

export function useTheme() {
  const [theme, setTheme] =
    useState<Theme>(getInitialTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme

    try {
      localStorage.setItem(
        THEME_STORAGE_KEY,
        theme,
      )
    } catch {
      // Theme remains usable without storage.
    }
  }, [theme])

  function toggleTheme() {
    setTheme((current) =>
      current === 'light' ? 'dark' : 'light',
    )
  }

  return {
    theme,
    toggleTheme,
  }
}
