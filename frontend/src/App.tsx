import { Calculator } from './components/Calculator'
import { History } from './components/History'
import { ApiStatus } from './components/ApiStatus'
import { ThemeToggle } from './components/ThemeToggle'
import { useCalculator } from './hooks/useCalculator'
import { useHistory } from './hooks/useHistory'
import { useTheme } from './hooks/useTheme'
import { useKeyboard } from './hooks/useKeyboard'
import './App.css'

function App() {
  const history = useHistory()
  const calculator = useCalculator(history.addEntry)
  const { theme, toggleTheme } = useTheme()

  useKeyboard(calculator)

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <div className="brand-mark">
            f.
          </div>

          <div className="brand-text">
            <span className="brand-name">
              forma.
            </span>

            <span className="brand-description">
              CALCULATION WORKSPACE
            </span>
          </div>
        </div>

        <div className="header-actions">
          <ApiStatus />

          <ThemeToggle
            theme={theme}
            onToggle={toggleTheme}
          />
        </div>
      </header>

      <main className="app-main">
        <section className="app-intro">
          <span className="section-eyebrow">
            EVERYDAY ESSENTIALS
          </span>

          <h1>Numbers, made simple.</h1>

          <p>
            From everyday calculations to advanced
            operations. A little more clarity in
            every number.
          </p>
        </section>

        <div className="workspace">
          <Calculator calculator={calculator} />

          <History
            entries={history.history}
            onReuse={calculator.reuseResult}
            onRemove={history.removeEntry}
            onClear={history.clearHistory}
            disabled={calculator.isLoading}
          />
        </div>

        <div className="keyboard-hint">
          <span>Keyboard supported</span>

          <div className="keyboard-shortcuts">
            <span>
              <kbd>Enter</kbd> Calculate
            </span>

            <span>
              <kbd>Esc</kbd> Clear
            </span>

            <span>
              <kbd>⌫</kbd> Delete
            </span>
          </div>
        </div>
      </main>

      <footer className="app-footer">
        <div className="footer-brand">
          forma. — A full-stack calculator.
        </div>

        <div className="footer-credits">
          <span>React · TypeScript · Go</span>
          <span>Built by Osman Berk An</span>
        </div>
      </footer>
    </div>
  )
}

export default App
