import { useEffect, useState } from 'react'
import type { useCalculator } from '../hooks/useCalculator'
import type { BinaryOperation } from '../types/calculator'
import { formatError } from '../utils/formatError'
import './Calculator.css'

interface CalculatorProps {
  calculator: ReturnType<typeof useCalculator>
}

interface CopyFeedback {
  message: string
  display: string
  expression: string
  value: number
}

export function Calculator({
  calculator,
}: CalculatorProps) {
  const [copyFeedback, setCopyFeedback] =
    useState<CopyFeedback | null>(null)

  const {
    display,
    displayMode,
    expression,
    operation,
    isLoading,
    error,
    rawResult,
    lastAnswer,
    inputDigit,
    inputDecimal,
    toggleSign,
    backspace,
    clear,
    selectOperation,
    applyUnary,
    equals,
    recallAnswer,
  } = calculator

  const displayedValue = rawResult ?? Number(display)

  // Automatically dismiss copy feedback.
  useEffect(() => {
    if (!copyFeedback) return

    const timeout = window.setTimeout(() => {
      setCopyFeedback(null)
    }, 2000)

    return () => window.clearTimeout(timeout)
  }, [copyFeedback])

  // Only show feedback for the copied value.
  const activeCopyFeedback =
    copyFeedback &&
    copyFeedback.display === display &&
    copyFeedback.expression === expression &&
    copyFeedback.value === displayedValue &&
    !error &&
    !isLoading
      ? copyFeedback.message
      : ''

  async function copyResult() {
    let message: string

    try {
      await navigator.clipboard.writeText(
        String(displayedValue),
      )

      message = 'Copied!'
    } catch {
      message = 'Copy unavailable'
    }

    setCopyFeedback({
      message,
      display,
      expression,
      value: displayedValue,
    })
  }

  function operatorButton(
    value: BinaryOperation,
    symbol: string,
    label: string,
  ) {
    return (
      <button
        type="button"
        className={
          `calc-key key-operator ${
            operation === value ? 'key-active' : ''
          }`
        }
        onClick={() => selectOperation(value)}
        disabled={isLoading}
        aria-label={label}
        aria-pressed={operation === value}
      >
        {symbol}
      </button>
    )
  }

  function numberButton(digit: string) {
    return (
      <button
        type="button"
        className="calc-key key-number"
        onClick={() => inputDigit(digit)}
        disabled={isLoading}
      >
        {digit}
      </button>
    )
  }

  return (
    <section
      className="calculator-panel"
      aria-labelledby="calculator-title"
      aria-busy={isLoading}
      onClickCapture={(event) => {
        if (
          event.target instanceof Element &&
          event.target.closest('.calc-key')
        ) {
          setCopyFeedback(null)
        }
      }}
    >
      <header className="calculator-header">
        <div>
          <span className="section-eyebrow">
            YOUR TOOLKIT
          </span>

          <h2 id="calculator-title">
            Calculator
          </h2>
        </div>

        <span className="calculator-mode">
          Standard + Advanced
        </span>
      </header>

      <div className="calculator-display">
        <div className="display-top">
          <span className="display-label">
            {displayMode}
          </span>

          <button
            type="button"
            className="display-copy"
            onClick={copyResult}
            disabled={isLoading || Boolean(error)}
            aria-label="Copy displayed result"
          >
            <span aria-live="polite">
              {activeCopyFeedback || 'Copy'}
            </span>
          </button>
        </div>

        <div className="display-expression">
          {expression || '\u00A0'}
        </div>

        <output
          className="display-value"
          aria-label="Calculation result"
          aria-live="polite"
        >
          {error ? 'Error' : display}
        </output>
      </div>

      {error && (
        <div className="calculator-error" role="alert">
          <strong>Unable to calculate</strong>

          <p>{formatError(error)}</p>

          <span>
            Press AC or enter a new number.
          </span>
        </div>
      )}

      {isLoading && (
        <p className="loading-message" role="status">
          Calculating via API...
        </p>
      )}

      <div className="calculator-keypad">
        {operatorButton('power', 'xʸ', 'Power')}

        <button
          type="button"
          className="calc-key key-function"
          onClick={() => applyUnary('sqrt')}
          disabled={isLoading}
          aria-label="Square root"
        >
          √
        </button>

        <button
          type="button"
          className="calc-key key-function"
          onClick={() => applyUnary('percentage')}
          disabled={isLoading}
          aria-label="Percentage"
        >
          %
        </button>

        <button
          type="button"
          className="calc-key key-function"
          onClick={toggleSign}
          disabled={isLoading}
          aria-label="Toggle sign"
        >
          ±
        </button>

        <button
          type="button"
          className="calc-key key-clear"
          onClick={clear}
          disabled={isLoading}
          aria-label="All clear"
        >
          AC
        </button>

        <button
          type="button"
          className="calc-key key-function"
          onClick={backspace}
          disabled={isLoading}
          aria-label="Backspace"
        >
          ⌫
        </button>

        <button
          type="button"
          className="calc-key key-function"
          onClick={recallAnswer}
          disabled={isLoading || lastAnswer === null}
          aria-label="Recall last answer"
        >
          Ans
        </button>

        {operatorButton('divide', '÷', 'Divide')}

        {numberButton('7')}
        {numberButton('8')}
        {numberButton('9')}
        {operatorButton('multiply', '×', 'Multiply')}

        {numberButton('4')}
        {numberButton('5')}
        {numberButton('6')}
        {operatorButton('subtract', '−', 'Subtract')}

        {numberButton('1')}
        {numberButton('2')}
        {numberButton('3')}
        {operatorButton('add', '+', 'Add')}

        <button
          type="button"
          className="calc-key key-number key-zero"
          onClick={() => inputDigit('0')}
          disabled={isLoading}
        >
          0
        </button>

        <button
          type="button"
          className="calc-key key-number"
          onClick={inputDecimal}
          disabled={isLoading}
          aria-label="Decimal point"
        >
          .
        </button>

        <button
          type="button"
          className="calc-key key-equals"
          onClick={equals}
          disabled={isLoading}
          aria-label="Equals"
        >
          =
        </button>
      </div>

      <footer className="calculator-footer">
        <span>7 operations supported</span>
        <span>Powered by REST API</span>
      </footer>
    </section>
  )
}
