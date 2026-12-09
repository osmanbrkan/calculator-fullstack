import { act, renderHook } from '@testing-library/react'
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import { useCalculator } from './useCalculator'
import { calculate } from '../services/calculatorApi'

vi.mock('../services/calculatorApi', () => ({
  calculate: vi.fn(),
}))

const calculateMock = vi.mocked(calculate)

type Calculator = ReturnType<typeof useCalculator>

interface CalculatorRef {
  readonly current: Calculator
}

function enterNumber(
  result: CalculatorRef,
  value: string,
) {
  for (const character of value) {
    act(() => {
      if (character === '.') {
        result.current.inputDecimal()
      } else if (character === '-') {
        result.current.toggleSign()
      } else {
        result.current.inputDigit(character)
      }
    })
  }
}

async function pressEquals(result: CalculatorRef) {
  await act(async () => {
    await result.current.equals()
  })
}

describe('useCalculator', () => {
  beforeEach(() => {
    calculateMock.mockReset()

    // Simulate the backend calculation service.
    calculateMock.mockImplementation(async (request) => {
      const { operation, a, b } = request

      let result: number

      switch (operation) {
        case 'add':
          result = a + Number(b)
          break

        case 'subtract':
          result = a - Number(b)
          break

        case 'multiply':
          result = a * Number(b)
          break

        case 'divide':
          if (b === 0) {
            throw new Error(
              'division by zero is not allowed',
            )
          }

          result = a / Number(b)
          break

        case 'power':
          result = Math.pow(a, Number(b))
          break

        case 'sqrt':
          if (a < 0) {
            throw new Error(
              'square root of a negative number is not allowed',
            )
          }

          result = Math.sqrt(a)
          break

        case 'percentage':
          result = a / 100
          break
      }

      if (!Number.isFinite(result)) {
        throw new Error(
          'calculation produced a non-finite result',
        )
      }

      return { result }
    })
  })

  describe('initial state and number input', () => {
    it('initializes with a clean state', () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      expect(result.current.display).toBe('0')
      expect(result.current.expression).toBe('')
      expect(result.current.operation).toBeNull()
      expect(result.current.error).toBeNull()
      expect(result.current.rawResult).toBeNull()
      expect(result.current.lastAnswer).toBeNull()
      expect(result.current.isLoading).toBe(false)
      expect(result.current.displayMode).toBe('INPUT')
    })

    it('accepts multiple digits', () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '123')

      expect(result.current.display).toBe('123')
    })

    it('prevents unnecessary leading zeros', () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '0005')

      expect(result.current.display).toBe('5')
    })

    it('ignores invalid digit input', () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      act(() => {
        result.current.inputDigit('abc')
      })

      expect(result.current.display).toBe('0')
    })

    it('limits input to fifteen digits', () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '1234567890123456')

      expect(result.current.display).toBe(
        '123456789012345',
      )
    })

    it('supports decimal input', () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '12.5')

      expect(result.current.display).toBe('12.5')
    })

    it('prevents duplicate decimal points', () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '1.2.3')

      expect(result.current.display).toBe('1.23')
    })

    it('supports decimal input starting from zero', () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '.5')

      expect(result.current.display).toBe('0.5')
    })

    it('toggles the sign of a number', () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '5')

      act(() => result.current.toggleSign())

      expect(result.current.display).toBe('-5')

      act(() => result.current.toggleSign())

      expect(result.current.display).toBe('5')
    })

    it('supports negative number input from zero', () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '-8')

      expect(result.current.display).toBe('-8')
    })
  })

  describe('binary operations', () => {
    it.each([
      ['add', 12, 8, 20],
      ['subtract', 12, 8, 4],
      ['multiply', 12, 8, 96],
      ['divide', 12, 8, 1.5],
      ['power', 2, 3, 8],
    ] as const)(
      'performs %s through the API',
      async (operation, a, b, expected) => {
        const { result } = renderHook(
          () => useCalculator(),
        )

        enterNumber(result, String(a))

        act(() => {
          result.current.selectOperation(operation)
        })

        enterNumber(result, String(b))

        await pressEquals(result)

        expect(result.current.display).toBe(
          String(expected),
        )

        expect(result.current.rawResult).toBe(expected)
        expect(result.current.lastAnswer).toBe(expected)
        expect(result.current.displayMode).toBe('RESULT')

        expect(calculateMock).toHaveBeenCalledWith({
          operation,
          a,
          b,
        })
      },
    )

    it('does not calculate before equals is pressed', () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '5')

      act(() => {
        result.current.selectOperation('add')
      })

      enterNumber(result, '4')

      expect(calculateMock).not.toHaveBeenCalled()
      expect(result.current.expression).toBe('5 + 4')
      expect(result.current.displayMode).toBe('INPUT')
    })

    it('ignores equals without an operator', async () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '9')

      await pressEquals(result)

      expect(calculateMock).not.toHaveBeenCalled()
      expect(result.current.display).toBe('9')
    })

    it('ignores equals when an operand is missing', async () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '9')

      act(() => {
        result.current.selectOperation('add')
      })

      await pressEquals(result)

      expect(calculateMock).not.toHaveBeenCalled()
    })

    it('replaces a pending operator', async () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '9')

      act(() => {
        result.current.selectOperation('add')
      })

      act(() => {
        result.current.selectOperation('multiply')
      })

      enterNumber(result, '2')

      await pressEquals(result)

      expect(result.current.display).toBe('18')
      expect(calculateMock).toHaveBeenCalledTimes(1)
    })
  })

  describe('mathematical precedence', () => {
    it('evaluates multiplication before addition', async () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '2')

      act(() => {
        result.current.selectOperation('add')
      })

      enterNumber(result, '3')

      act(() => {
        result.current.selectOperation('multiply')
      })

      enterNumber(result, '4')

      await pressEquals(result)

      expect(result.current.display).toBe('14')

      expect(calculateMock).toHaveBeenNthCalledWith(
        1,
        {
          operation: 'multiply',
          a: 3,
          b: 4,
        },
      )

      expect(calculateMock).toHaveBeenNthCalledWith(
        2,
        {
          operation: 'add',
          a: 2,
          b: 12,
        },
      )

      expect(result.current.expression).toBe(
        '2 + 3 × 4 =',
      )
    })

    it('evaluates multiplication before subtraction', async () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '10')

      act(() => {
        result.current.selectOperation('subtract')
      })

      enterNumber(result, '2')

      act(() => {
        result.current.selectOperation('multiply')
      })

      enterNumber(result, '3')

      await pressEquals(result)

      expect(result.current.display).toBe('4')
    })

    it('evaluates exponentiation before addition', async () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '2')

      act(() => {
        result.current.selectOperation('add')
      })

      enterNumber(result, '3')

      act(() => {
        result.current.selectOperation('power')
      })

      enterNumber(result, '2')

      await pressEquals(result)

      expect(result.current.display).toBe('11')
    })

    it('evaluates exponentiation from right to left', async () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '2')

      act(() => {
        result.current.selectOperation('power')
      })

      enterNumber(result, '3')

      act(() => {
        result.current.selectOperation('power')
      })

      enterNumber(result, '2')

      await pressEquals(result)

      expect(result.current.display).toBe('512')

      expect(calculateMock).toHaveBeenNthCalledWith(
        1,
        {
          operation: 'power',
          a: 3,
          b: 2,
        },
      )
    })

    it('evaluates equal-precedence operations from left to right', async () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '20')

      act(() => {
        result.current.selectOperation('divide')
      })

      enterNumber(result, '2')

      act(() => {
        result.current.selectOperation('multiply')
      })

      enterNumber(result, '3')

      await pressEquals(result)

      expect(result.current.display).toBe('30')
    })

    it('evaluates chained subtraction from left to right', async () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '20')

      act(() => {
        result.current.selectOperation('subtract')
      })

      enterNumber(result, '5')

      act(() => {
        result.current.selectOperation('subtract')
      })

      enterNumber(result, '3')

      await pressEquals(result)

      expect(result.current.display).toBe('12')
    })

    it('preserves negative operands in expressions', async () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '10')

      act(() => {
        result.current.selectOperation('add')
      })

      enterNumber(result, '-5')

      await pressEquals(result)

      expect(result.current.display).toBe('5')

      expect(result.current.expression).toBe(
        '10 + (-5) =',
      )
    })

    it('preserves precision between calculations', async () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '1')

      act(() => {
        result.current.selectOperation('divide')
      })

      enterNumber(result, '3')

      await pressEquals(result)

      expect(result.current.display).toBe(
        '0.333333333333',
      )

      act(() => {
        result.current.selectOperation('multiply')
      })

      enterNumber(result, '3')

      await pressEquals(result)

      expect(result.current.display).toBe('1')
    })
  })

  describe('unary operations', () => {
    it('calculates square roots', async () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '81')

      await act(async () => {
        await result.current.applyUnary('sqrt')
      })

      expect(result.current.display).toBe('9')

      expect(calculateMock).toHaveBeenCalledWith({
        operation: 'sqrt',
        a: 81,
      })
    })

    it('calculates percentages', async () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '50')

      await act(async () => {
        await result.current.applyUnary('percentage')
      })

      expect(result.current.display).toBe('0.5')
    })

    it('supports unary operations inside expressions', async () => {
      const onCalculation = vi.fn()

      const { result } = renderHook(
        () => useCalculator(onCalculation),
      )

      enterNumber(result, '10')

      act(() => {
        result.current.selectOperation('add')
      })

      enterNumber(result, '81')

      await act(async () => {
        await result.current.applyUnary('sqrt')
      })

      expect(result.current.display).toBe('9')
      expect(onCalculation).not.toHaveBeenCalled()

      await pressEquals(result)

      expect(result.current.display).toBe('19')

      expect(onCalculation).toHaveBeenCalledTimes(1)

      expect(onCalculation).toHaveBeenCalledWith(
        expect.objectContaining({
          expression: '10 + √(81)',
          result: 19,
        }),
      )
    })

    it('ignores unary operations when an operand is missing', async () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '10')

      act(() => {
        result.current.selectOperation('add')
      })

      await act(async () => {
        await result.current.applyUnary('sqrt')
      })

      expect(calculateMock).not.toHaveBeenCalled()
    })
  })

  describe('clear, backspace and answer recall', () => {
    it('clears the current calculation', () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '123')

      act(() => {
        result.current.selectOperation('add')
      })

      act(() => result.current.clear())

      expect(result.current.display).toBe('0')
      expect(result.current.expression).toBe('')
      expect(result.current.operation).toBeNull()
    })

    it('deletes the last digit', () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '123')

      act(() => result.current.backspace())

      expect(result.current.display).toBe('12')
    })

    it('returns to zero when deleting the final digit', () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '5')

      act(() => result.current.backspace())

      expect(result.current.display).toBe('0')
    })

    it('removes a pending operator', () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '125')

      act(() => {
        result.current.selectOperation('add')
      })

      act(() => result.current.backspace())

      expect(result.current.display).toBe('125')
      expect(result.current.operation).toBeNull()
      expect(result.current.expression).toBe('125')
    })

    it('preserves earlier expression parts when deleting an operator', async () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '5')

      act(() => {
        result.current.selectOperation('multiply')
      })

      enterNumber(result, '4')

      act(() => {
        result.current.selectOperation('add')
      })

      act(() => result.current.backspace())

      expect(result.current.expression).toBe('5 × 4')

      await pressEquals(result)

      expect(result.current.display).toBe('20')
    })

    it('recalls the last answer after clearing', async () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '12')

      act(() => {
        result.current.selectOperation('add')
      })

      enterNumber(result, '8')

      await pressEquals(result)

      act(() => result.current.clear())

      expect(result.current.display).toBe('0')

      act(() => result.current.recallAnswer())

      expect(result.current.display).toBe('20')
    })

    it('ignores answer recall before any calculation', () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      act(() => result.current.recallAnswer())

      expect(result.current.display).toBe('0')
    })

    it('reuses a history result', () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      act(() => result.current.reuseResult(42))

      expect(result.current.display).toBe('42')
      expect(result.current.rawResult).toBe(42)
    })

    it('rejects invalid reused results', () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      act(() => result.current.reuseResult(Infinity))
      act(() => result.current.reuseResult(NaN))

      expect(result.current.display).toBe('0')
    })

    it('starts fresh input after a completed calculation', async () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '81')

      await act(async () => {
        await result.current.applyUnary('sqrt')
      })

      enterNumber(result, '5')

      expect(result.current.display).toBe('5')
      expect(result.current.rawResult).toBeNull()
      expect(result.current.displayMode).toBe('INPUT')
    })
  })

  describe('history and state management', () => {
    it('creates only one history entry for a chained expression', async () => {
      const onCalculation = vi.fn()

      const { result } = renderHook(
        () => useCalculator(onCalculation),
      )

      enterNumber(result, '5')

      act(() => {
        result.current.selectOperation('multiply')
      })

      enterNumber(result, '4')

      act(() => {
        result.current.selectOperation('add')
      })

      enterNumber(result, '2')

      await pressEquals(result)

      expect(result.current.display).toBe('22')
      expect(onCalculation).toHaveBeenCalledTimes(1)

      expect(onCalculation).toHaveBeenCalledWith(
        expect.objectContaining({
          id: expect.any(String),
          expression: '5 × 4 + 2',
          result: 22,
          createdAt: expect.any(String),
        }),
      )
    })

    it('shows the calculation loading state', async () => {
      let resolveRequest:
        | ((value: { result: number }) => void)
        | undefined

      calculateMock.mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveRequest = resolve
          }),
      )

      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '5')

      act(() => {
        result.current.selectOperation('add')
      })

      enterNumber(result, '5')

      let pending: Promise<void> | undefined

      act(() => {
        pending = result.current.equals()
      })

      expect(result.current.isLoading).toBe(true)

      expect(result.current.displayMode).toBe(
        'CALCULATING',
      )

      await act(async () => {
        resolveRequest?.({ result: 10 })
        await pending
      })

      expect(result.current.isLoading).toBe(false)
      expect(result.current.display).toBe('10')
      expect(result.current.displayMode).toBe('RESULT')
    })
  })

  describe('error handling', () => {
    it('handles division by zero without saving history', async () => {
      const onCalculation = vi.fn()

      const { result } = renderHook(
        () => useCalculator(onCalculation),
      )

      enterNumber(result, '10')

      act(() => {
        result.current.selectOperation('divide')
      })

      enterNumber(result, '0')

      await pressEquals(result)

      expect(result.current.error).toBe(
        'division by zero is not allowed',
      )

      expect(result.current.displayMode).toBe('ERROR')
      expect(result.current.isLoading).toBe(false)
      expect(onCalculation).not.toHaveBeenCalled()
    })

    it('handles negative square roots', async () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '-9')

      await act(async () => {
        await result.current.applyUnary('sqrt')
      })

      expect(result.current.error).toContain(
        'negative number',
      )
    })

    it('handles non-finite results', async () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '10')

      act(() => {
        result.current.selectOperation('power')
      })

      enterNumber(result, '400')

      await pressEquals(result)

      expect(result.current.error).toContain(
        'non-finite result',
      )
    })

    it('handles API connection failures', async () => {
      calculateMock.mockRejectedValueOnce(
        new Error('Unable to connect to the API'),
      )

      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '81')

      await act(async () => {
        await result.current.applyUnary('sqrt')
      })

      expect(result.current.error).toBe(
        'Unable to connect to the API',
      )

      expect(result.current.isLoading).toBe(false)
    })

    it('handles unexpected non-Error failures', async () => {
      calculateMock.mockRejectedValueOnce(
        'Unexpected failure',
      )

      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '81')

      await act(async () => {
        await result.current.applyUnary('sqrt')
      })

      expect(result.current.error).toBe(
        'An unexpected error occurred.',
      )
    })

    it('recovers from an error using new number input', async () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '-9')

      await act(async () => {
        await result.current.applyUnary('sqrt')
      })

      expect(result.current.error).not.toBeNull()

      enterNumber(result, '5')

      expect(result.current.error).toBeNull()
      expect(result.current.display).toBe('5')
      expect(result.current.displayMode).toBe('INPUT')
    })

    it('recovers from an error using AC', async () => {
      const { result } = renderHook(
        () => useCalculator(),
      )

      enterNumber(result, '-9')

      await act(async () => {
        await result.current.applyUnary('sqrt')
      })

      act(() => result.current.clear())

      expect(result.current.error).toBeNull()
      expect(result.current.display).toBe('0')
    })
  })
})
