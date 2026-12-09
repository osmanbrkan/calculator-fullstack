import { useEffect, useState } from 'react'
import type { HistoryEntry } from '../types/calculator'

const STORAGE_KEY = 'forma-calculation-history'
const MAX_HISTORY_ENTRIES = 50

function isHistoryEntry(value: unknown): value is HistoryEntry {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const entry = value as Partial<HistoryEntry>

  return (
    typeof entry.id === 'string' &&
    typeof entry.expression === 'string' &&
    typeof entry.result === 'number' &&
    Number.isFinite(entry.result) &&
    typeof entry.createdAt === 'string' &&
    Number.isFinite(Date.parse(entry.createdAt))
  )
}

function loadHistory(): HistoryEntry[] {
  try {
    const storedHistory = localStorage.getItem(STORAGE_KEY)

    if (!storedHistory) return []

    const parsed: unknown = JSON.parse(storedHistory)

    if (!Array.isArray(parsed)) return []

    return parsed
      .filter(isHistoryEntry)
      .slice(0, MAX_HISTORY_ENTRIES)
  } catch {
    return []
  }
}

export function useHistory() {
  const [history, setHistory] =
    useState<HistoryEntry[]>(loadHistory)

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(history),
      )
    } catch {
      // History remains available in memory
      // if browser storage is unavailable.
    }
  }, [history])

  function addEntry(entry: HistoryEntry) {
    if (!isHistoryEntry(entry)) return

    setHistory((previous) =>
      [entry, ...previous].slice(0, MAX_HISTORY_ENTRIES),
    )
  }

  function removeEntry(id: string) {
    setHistory((previous) =>
      previous.filter((entry) => entry.id !== id),
    )
  }

  function clearHistory() {
    setHistory([])
  }

  return {
    history,
    addEntry,
    removeEntry,
    clearHistory,
  }
}
