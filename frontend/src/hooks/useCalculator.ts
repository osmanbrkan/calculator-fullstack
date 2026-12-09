import { useRef, useState } from 'react'
import { calculate } from '../services/calculatorApi'
import { OPERATION_SYMBOLS } from '../types/calculator'
import type {
  BinaryOperation,
  UnaryOperation,
  HistoryEntry,
} from '../types/calculator'
import { formatNumber } from '../utils/formatNumber'

const MAX_INPUT_DIGITS = 15

interface Operand {
  value: number
  text: string
}

interface ExpressionPart {
  operand: Operand
  operator: BinaryOperation
}

const OPERATION_PRECEDENCE: Record<
  BinaryOperation,
  number
> = {
  add: 1,
  subtract: 1,
  multiply: 2,
  divide: 2,
  power: 3,
}

// Format negative operands without changing their value.
function formatOperand(text: string): string {
  return text.startsWith('-')
    ? `(${text})`
    : text
}

// Build a readable expression from operands and operators.
function buildExpression(
  parts: ExpressionPart[],
  currentOperand?: Operand,
): string {
  const tokens: string[] = []

  for (const part of parts) {
    tokens.push(formatOperand(part.operand.text))
    tokens.push(OPERATION_SYMBOLS[part.operator])
  }

  if (currentOperand) {
    tokens.push(
      parts.length > 0
        ? formatOperand(currentOperand.text)
        : currentOperand.text,
    )
  }

  return tokens.join(' ')
}

// Resolve operations according to mathematical precedence.
// Every actual calculation is performed by the Go API.
async function evaluateExpression(
  parts: ExpressionPart[],
  finalOperand: Operand,
): Promise<number> {
  const values = [
    ...parts.map((part) => part.operand.value),
    finalOperand.value,
  ]

  const operators = parts.map(
    (part) => part.operator,
  )

  while (operators.length > 0) {
    let selectedIndex = 0

    for (let i = 1; i < operators.length; i++) {
      const current = operators[i]
      const selected = operators[selectedIndex]

      const currentPriority =
        OPERATION_PRECEDENCE[current]

      const selectedPriority =
        OPERATION_PRECEDENCE[selected]

      if (
        currentPriority > selectedPriority ||
        (
          currentPriority === selectedPriority &&
          current === 'power'
        )
      ) {
        selectedIndex = i
      }
    }

    const response = await calculate({
      operation: operators[selectedIndex],
      a: values[selectedIndex],
      b: values[selectedIndex + 1],
    })

    values.splice(
      selectedIndex,
      2,
      response.result,
    )

    operators.splice(selectedIndex, 1)
  }

  return values[0]
}

export function useCalculator(
  onCalculation?: (entry: HistoryEntry) => void,
) {
  const [display, setDisplay] = useState('0')

  const [parts, setParts] =
    useState<ExpressionPart[]>([])

  const [waitingForOperand, setWaitingForOperand] =
    useState(false)

  const [expressionOverride, setExpressionOverride] =
    useState<string | null>(null)

  const [operandLabel, setOperandLabel] =
    useState<string | null>(null)

  const [isLoading, setIsLoading] =
    useState(false)

  const [error, setError] =
    useState<string | null>(null)

  const [rawResult, setRawResult] =
    useState<number | null>(null)

  const [lastAnswer, setLastAnswer] =
    useState<number | null>(null)

  const requestInProgress = useRef(false)

  const operation =
    parts.length > 0
      ? parts[parts.length - 1].operator
      : null

  const displayMode =
  isLoading
    ? 'CALCULATING'
    : error
      ? 'ERROR'
      : parts.length === 0 && rawResult !== null
        ? 'RESULT'
        : 'INPUT'

  function currentValue(): number {
    return rawResult ?? Number(display)
  }

  function currentOperand(): Operand {
    return {
      value: currentValue(),
      text: operandLabel ?? display,
    }
  }

  // Derive the visible expression from the current state.
  const expression =
    expressionOverride ??
    (
      waitingForOperand && parts.length > 0
        ? buildExpression(parts)
        : parts.length > 0 ||
            display !== '0' ||
            rawResult !== null
          ? buildExpression(parts, currentOperand())
          : ''
    )

  function clear() {
    if (requestInProgress.current) return

    setDisplay('0')
    setParts([])
    setWaitingForOperand(false)
    setExpressionOverride(null)
    setOperandLabel(null)
    setError(null)
    setRawResult(null)
  }

  function inputDigit(digit: string) {
    if (
      requestInProgress.current ||
      !/^\d$/.test(digit)
    ) {
      return
    }

    if (error) {
      clear()
      setDisplay(digit)
      return
    }

    setExpressionOverride(null)
    setOperandLabel(null)

    if (
      waitingForOperand ||
      rawResult !== null
    ) {
      setDisplay(digit)
      setWaitingForOperand(false)
      setRawResult(null)
      return
    }

    const digitCount =
      display.replace(/[^0-9]/g, '').length

    if (digitCount >= MAX_INPUT_DIGITS) {
      return
    }

    if (display === '0') {
      setDisplay(digit)
    } else if (display === '-0') {
      setDisplay('-' + digit)
    } else {
      setDisplay(display + digit)
    }
  }

  function inputDecimal() {
    if (requestInProgress.current) return

    if (error) {
      clear()
      setDisplay('0.')
      return
    }

    setExpressionOverride(null)
    setOperandLabel(null)

    if (
      waitingForOperand ||
      rawResult !== null
    ) {
      setDisplay('0.')
      setWaitingForOperand(false)
      setRawResult(null)
      return
    }

    if (!display.includes('.')) {
      setDisplay(display + '.')
    }
  }

  function toggleSign() {
    if (requestInProgress.current || error) {
      return
    }

    setExpressionOverride(null)

    if (
      waitingForOperand &&
      parts.length > 0
    ) {
      setDisplay('-0')
      setRawResult(null)
      setOperandLabel(null)
      setWaitingForOperand(false)
      return
    }

    if (rawResult !== null) {
      const value = -rawResult

      setRawResult(value)
      setDisplay(formatNumber(value))

      setOperandLabel(
        operandLabel && parts.length > 0
          ? `-(${operandLabel})`
          : null,
      )

      return
    }

    setDisplay(
      display.startsWith('-')
        ? display.slice(1)
        : '-' + display,
    )
  }

  function backspace() {
    if (requestInProgress.current || error) {
      return
    }

    // Remove the last operator and restore its operand.
    if (waitingForOperand && parts.length > 0) {
      const lastPart = parts[parts.length - 1]

      setParts(parts.slice(0, -1))
      setDisplay(formatNumber(lastPart.operand.value))
      setRawResult(lastPart.operand.value)
      setOperandLabel(lastPart.operand.text)
      setWaitingForOperand(false)
      setExpressionOverride(null)

      return
    }

    // Preserve the precision of calculated results.
    if (rawResult !== null) return

    const next = display.slice(0, -1)

    setExpressionOverride(null)
    setOperandLabel(null)

    setDisplay(
      next === '' || next === '-'
        ? '0'
        : next,
    )
  }

  function reuseResult(value: number) {
    if (
      requestInProgress.current ||
      !Number.isFinite(value)
    ) {
      return
    }

    if (error) {
      setParts([])
    }

    setDisplay(formatNumber(value))
    setRawResult(value)
    setWaitingForOperand(false)
    setExpressionOverride(null)
    setOperandLabel(null)
    setError(null)
  }

  function recallAnswer() {
    if (lastAnswer !== null) {
      reuseResult(lastAnswer)
    }
  }

  function saveCalculation(
    calculationExpression: string,
    result: number,
  ) {
    setLastAnswer(result)

    onCalculation?.({
      id:
        globalThis.crypto?.randomUUID?.() ??
        `${Date.now()}-${Math.random()
          .toString(36)
          .slice(2)}`,
      expression: calculationExpression,
      result,
      createdAt: new Date().toISOString(),
    })
  }

  async function execute(
    calculation: () => Promise<number>,
    calculationExpression: string,
    completed: boolean,
    nextOperandLabel: string | null = null,
  ): Promise<void> {
    if (requestInProgress.current) return

    requestInProgress.current = true

    setIsLoading(true)
    setError(null)

    setExpressionOverride(
      completed
        ? `${calculationExpression} =`
        : calculationExpression,
    )

    try {
      const result = await calculation()

      setRawResult(result)
      setDisplay(formatNumber(result))
      setWaitingForOperand(false)

      if (completed) {
        setParts([])
        setOperandLabel(null)

        saveCalculation(
          calculationExpression,
          result,
        )
      } else {
        // Keep intermediate unary operations within
        // the active expression instead of History.
        setOperandLabel(nextOperandLabel)
        setExpressionOverride(null)
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred.',
      )

      setParts([])
      setRawResult(null)
      setOperandLabel(null)
      setWaitingForOperand(true)
    } finally {
      requestInProgress.current = false
      setIsLoading(false)
    }
  }

  function selectOperation(
    next: BinaryOperation,
  ) {
    if (requestInProgress.current || error) {
      return
    }

    setExpressionOverride(null)

    // Replace an operator if no new operand
    // has been entered yet.
    if (
      waitingForOperand &&
      parts.length > 0
    ) {
      setParts(
        parts.map((part, index) =>
          index === parts.length - 1
            ? { ...part, operator: next }
            : part,
        ),
      )

      return
    }

    const operand = currentOperand()

    setParts([
      ...parts,
      {
        operand,
        operator: next,
      },
    ])

    setWaitingForOperand(true)
  }

  async function equals() {
    if (
      requestInProgress.current ||
      error ||
      parts.length === 0 ||
      waitingForOperand
    ) {
      return
    }

    const finalOperand = currentOperand()

    const calculationExpression =
      buildExpression(parts, finalOperand)

    await execute(
      () => evaluateExpression(
        parts,
        finalOperand,
      ),
      calculationExpression,
      true,
    )
  }

  async function applyUnary(
    next: UnaryOperation,
  ) {
    if (requestInProgress.current || error) {
      return
    }

    if (
      waitingForOperand &&
      parts.length > 0
    ) {
      return
    }

    const value = currentValue()

    const operandText =
      parts.length > 0
        ? currentOperand().text
        : display

    const unaryExpression =
      next === 'sqrt'
        ? `√(${operandText})`
        : `${formatOperand(operandText)}%`

    const calculationExpression =
      buildExpression(parts, {
        value,
        text: unaryExpression,
      })

    const completed = parts.length === 0

    await execute(
      async () => {
        const response = await calculate({
          operation: next,
          a: value,
        })

        return response.result
      },
      calculationExpression,
      completed,
      completed ? null : unaryExpression,
    )
  }


  return {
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
    reuseResult,
  }
  
}