import { useEffect, useState } from 'react'
import type { HistoryEntry } from '../types/calculator'
import { formatNumber } from '../utils/formatNumber'
import './History.css'

interface HistoryProps {
  entries: HistoryEntry[]
  onReuse: (value: number) => void
  onRemove: (id: string) => void
  onClear: () => void
  disabled?: boolean
}

interface HistoryFeedback {
  message: string
}

export function History({
  entries,
  onReuse,
  onRemove,
  onClear,
  disabled = false,
}: HistoryProps) {
  const [feedback, setFeedback] =
    useState<HistoryFeedback | null>(null)

  // Automatically dismiss feedback after two seconds.
  useEffect(() => {
    if (!feedback) return

    const timeout = window.setTimeout(() => {
      setFeedback(null)
    }, 2000)

    return () => window.clearTimeout(timeout)
  }, [feedback])

  function showFeedback(message: string) {
    setFeedback({ message })
  }

  async function copyResult(value: number) {
    try {
      await navigator.clipboard.writeText(String(value))
      showFeedback('Result copied.')
    } catch {
      showFeedback('Unable to copy the result.')
    }
  }

  function clearAll() {
    onClear()
    showFeedback('History cleared.')
  }

  return (
    <section
      className="history-panel"
      aria-labelledby="history-title"
    >
      <header className="history-header">
        <div>
          <span className="section-eyebrow">
            YOUR WORKSPACE
          </span>

          <h2 id="history-title">History</h2>

          <p className="history-subtitle">
            Pick up where you left off.
          </p>
        </div>

        <span className="history-count">
          {entries.length}
        </span>
      </header>

      {entries.length === 0 ? (
        <div className="history-empty">
          <div
            className="history-empty-icon"
            aria-hidden="true"
          >
            ↺
          </div>

          <h3>A fresh start.</h3>

          <p>
            Your completed calculations will
            appear here.
          </p>
        </div>
      ) : (
        <ul className="history-list">
          {entries.map((entry) => (
            <li
              className="history-entry"
              key={entry.id}
            >
              <button
                type="button"
                className="history-result"
                onClick={() => onReuse(entry.result)}
                disabled={disabled}
                aria-label={
                  `Reuse result ${formatNumber(entry.result)}`
                }
              >
                <span className="history-expression">
                  {entry.expression}
                </span>

                <strong>
                  {formatNumber(entry.result)}
                </strong>
              </button>

              <div className="history-actions">
                <button
                  type="button"
                  className="history-action"
                  onClick={() => copyResult(entry.result)}
                  aria-label="Copy result"
                  title="Copy result"
                >
                  Copy
                </button>

                <button
                  type="button"
                  className="history-action"
                  onClick={() => onRemove(entry.id)}
                  aria-label={
                    `Remove calculation ${entry.expression}`
                  }
                  title="Remove calculation"
                >
                  ×
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <p
        className="history-feedback"
        role="status"
        aria-live="polite"
      >
        {feedback?.message ?? ''}
      </p>

      {entries.length > 0 && (
        <footer className="history-footer">
          <span>Select a result to reuse it.</span>

          <button
            type="button"
            className="history-clear"
            onClick={clearAll}
          >
            Clear history
          </button>
        </footer>
      )}
    </section>
  )
}
