import {
    act,
    fireEvent,
    render,
    screen,
    within,
  } from '@testing-library/react'
  
  import userEvent from '@testing-library/user-event'
  
  import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
  } from 'vitest'
  
  import { Calculator } from './Calculator'
  import type { useCalculator } from '../hooks/useCalculator'
  
  type CalculatorState = ReturnType<typeof useCalculator>
  
  function createCalculator(
    overrides: Partial<CalculatorState> = {},
  ) {
    return {
      display: '0',
      displayMode: 'INPUT',
      expression: '',
      operation: null,
      isLoading: false,
      error: null,
      rawResult: null,
      lastAnswer: null,
  
      inputDigit: vi.fn(),
      inputDecimal: vi.fn(),
      toggleSign: vi.fn(),
      backspace: vi.fn(),
      clear: vi.fn(),
      selectOperation: vi.fn(),
      applyUnary: vi.fn().mockResolvedValue(undefined),
      equals: vi.fn().mockResolvedValue(undefined),
      recallAnswer: vi.fn(),
      reuseResult: vi.fn(),
  
      ...overrides,
    } satisfies CalculatorState
  }
  
  const writeText = vi.fn()
  
  describe('Calculator', () => {
    beforeEach(() => {
      writeText.mockReset()
      writeText.mockResolvedValue(undefined)
  
      vi.stubGlobal('navigator', {
        ...window.navigator,
        clipboard: { writeText },
      })
    })
  
    describe('rendering', () => {
      it('renders the calculator heading', () => {
        render(
          <Calculator calculator={createCalculator()} />,
        )
  
        expect(
          screen.getByRole('heading', {
            name: 'Calculator',
          }),
        ).toBeInTheDocument()
      })
  
      it('renders the initial display', () => {
        render(
          <Calculator calculator={createCalculator()} />,
        )
  
        expect(
          screen.getByLabelText('Calculation result'),
        ).toHaveTextContent('0')
  
        expect(
          screen.getByText('INPUT', { exact: true }),
        ).toBeInTheDocument()
      })
  
      it('renders the current expression and result', () => {
        render(
          <Calculator
            calculator={createCalculator({
              display: '20',
              expression: '12 + 8 =',
              displayMode: 'RESULT',
              rawResult: 20,
            })}
          />,
        )
  
        expect(
          screen.getByText('12 + 8 ='),
        ).toBeInTheDocument()
  
        expect(
          screen.getByLabelText('Calculation result'),
        ).toHaveTextContent('20')
  
        expect(
          screen.getByText('RESULT', { exact: true }),
        ).toBeInTheDocument()
      })
  
      it('renders all ten number keys', () => {
        render(
          <Calculator calculator={createCalculator()} />,
        )
  
        for (let digit = 0; digit <= 9; digit++) {
          expect(
            screen.getByRole('button', {
              name: String(digit),
            }),
          ).toBeInTheDocument()
        }
      })
  
      it('highlights the active operator', () => {
        render(
          <Calculator
            calculator={createCalculator({
              operation: 'add',
            })}
          />,
        )
  
        expect(
          screen.getByRole('button', {
            name: 'Add',
          }),
        ).toHaveAttribute('aria-pressed', 'true')
  
        expect(
          screen.getByRole('button', {
            name: 'Subtract',
          }),
        ).toHaveAttribute('aria-pressed', 'false')
      })
    })
  
    describe('number and operator interactions', () => {
      it.each([
        '0', '1', '2', '3', '4',
        '5', '6', '7', '8', '9',
      ])(
        'calls inputDigit when %s is clicked',
        async (digit) => {
          const calculator = createCalculator()
          const user = userEvent.setup()
  
          render(
            <Calculator calculator={calculator} />,
          )
  
          await user.click(
            screen.getByRole('button', {
              name: digit,
            }),
          )
  
          expect(
            calculator.inputDigit,
          ).toHaveBeenCalledWith(digit)
        },
      )
  
      it.each([
        ['Add', 'add'],
        ['Subtract', 'subtract'],
        ['Multiply', 'multiply'],
        ['Divide', 'divide'],
        ['Power', 'power'],
      ])(
        'calls the correct operation for %s',
        async (label, operation) => {
          const calculator = createCalculator()
          const user = userEvent.setup()
  
          render(
            <Calculator calculator={calculator} />,
          )
  
          await user.click(
            screen.getByRole('button', {
              name: label,
            }),
          )
  
          expect(
            calculator.selectOperation,
          ).toHaveBeenCalledWith(operation)
        },
      )
  
      it('supports decimal input', async () => {
        const calculator = createCalculator()
        const user = userEvent.setup()
  
        render(
          <Calculator calculator={calculator} />,
        )
  
        await user.click(
          screen.getByRole('button', {
            name: 'Decimal point',
          }),
        )
  
        expect(
          calculator.inputDecimal,
        ).toHaveBeenCalledTimes(1)
      })
  
      it.each([
        ['Square root', 'sqrt'],
        ['Percentage', 'percentage'],
      ])(
        'supports the %s operation',
        async (label, operation) => {
          const calculator = createCalculator()
          const user = userEvent.setup()
  
          render(
            <Calculator calculator={calculator} />,
          )
  
          await user.click(
            screen.getByRole('button', {
              name: label,
            }),
          )
  
          expect(
            calculator.applyUnary,
          ).toHaveBeenCalledWith(operation)
        },
      )
    })
  
    describe('calculator controls', () => {
      it('toggles the number sign', async () => {
        const calculator = createCalculator()
        const user = userEvent.setup()
  
        render(
          <Calculator calculator={calculator} />,
        )
  
        await user.click(
          screen.getByRole('button', {
            name: 'Toggle sign',
          }),
        )
  
        expect(
          calculator.toggleSign,
        ).toHaveBeenCalledTimes(1)
      })
  
      it('clears the calculator', async () => {
        const calculator = createCalculator()
        const user = userEvent.setup()
  
        render(
          <Calculator calculator={calculator} />,
        )
  
        await user.click(
          screen.getByRole('button', {
            name: 'All clear',
          }),
        )
  
        expect(
          calculator.clear,
        ).toHaveBeenCalledTimes(1)
      })
  
      it('supports backspace', async () => {
        const calculator = createCalculator()
        const user = userEvent.setup()
  
        render(
          <Calculator calculator={calculator} />,
        )
  
        await user.click(
          screen.getByRole('button', {
            name: 'Backspace',
          }),
        )
  
        expect(
          calculator.backspace,
        ).toHaveBeenCalledTimes(1)
      })
  
      it('calculates the result when equals is clicked', async () => {
        const calculator = createCalculator()
        const user = userEvent.setup()
  
        render(
          <Calculator calculator={calculator} />,
        )
  
        await user.click(
          screen.getByRole('button', {
            name: 'Equals',
          }),
        )
  
        expect(
          calculator.equals,
        ).toHaveBeenCalledTimes(1)
      })
  
      it('disables answer recall without a previous result', () => {
        render(
          <Calculator calculator={createCalculator()} />,
        )
  
        expect(
          screen.getByRole('button', {
            name: 'Recall last answer',
          }),
        ).toBeDisabled()
      })
  
      it('recalls a previous answer', async () => {
        const calculator = createCalculator({
          lastAnswer: 20,
        })
  
        const user = userEvent.setup()
  
        render(
          <Calculator calculator={calculator} />,
        )
  
        await user.click(
          screen.getByRole('button', {
            name: 'Recall last answer',
          }),
        )
  
        expect(
          calculator.recallAnswer,
        ).toHaveBeenCalledTimes(1)
      })
    })
  
    describe('loading and errors', () => {
      it('disables calculator controls while loading', () => {
        render(
          <Calculator
            calculator={createCalculator({
              isLoading: true,
              displayMode: 'CALCULATING',
            })}
          />,
        )
  
        const panel = screen.getByRole('region', {
          name: 'Calculator',
        })
  
        expect(panel).toHaveAttribute(
          'aria-busy',
          'true',
        )
  
        for (const button of within(panel).getAllByRole('button')) {
          expect(button).toBeDisabled()
        }
  
        expect(
          screen.getByText('Calculating via API...'),
        ).toBeInTheDocument()
      })
  
      it('displays a user-friendly mathematical error', () => {
        render(
          <Calculator
            calculator={createCalculator({
              error: 'division by zero is not allowed',
              displayMode: 'ERROR',
            })}
          />,
        )
  
        expect(
          screen.getByRole('alert'),
        ).toHaveTextContent('Cannot divide by zero.')
  
        expect(
          screen.getByLabelText('Calculation result'),
        ).toHaveTextContent('Error')
      })
  
      it('disables copying when an error is present', () => {
        render(
          <Calculator
            calculator={createCalculator({
              error: 'division by zero',
              displayMode: 'ERROR',
            })}
          />,
        )
  
        expect(
          screen.getByRole('button', {
            name: 'Copy displayed result',
          }),
        ).toBeDisabled()
      })
  
      it('keeps AC available after an error', () => {
        render(
          <Calculator
            calculator={createCalculator({
              error: 'division by zero',
              displayMode: 'ERROR',
            })}
          />,
        )
  
        expect(
          screen.getByRole('button', {
            name: 'All clear',
          }),
        ).toBeEnabled()
      })
    })
  
    describe('clipboard functionality', () => {
      it('copies the current displayed number', async () => {
        render(
          <Calculator
            calculator={createCalculator({
              display: '42',
            })}
          />,
        )
  
        await act(async () => {
          fireEvent.click(
            screen.getByRole('button', {
              name: 'Copy displayed result',
            }),
          )
        })
  
        expect(writeText).toHaveBeenCalledWith('42')
  
        expect(
          screen.getByText('Copied!'),
        ).toBeInTheDocument()
      })
  
      it('copies the full precision of a raw result', async () => {
        render(
          <Calculator
            calculator={createCalculator({
              display: '0.333333333333',
              rawResult: 1 / 3,
            })}
          />,
        )
  
        await act(async () => {
          fireEvent.click(
            screen.getByRole('button', {
              name: 'Copy displayed result',
            }),
          )
        })
  
        expect(
          writeText,
        ).toHaveBeenCalledWith(String(1 / 3))
      })
  
      it('handles clipboard errors', async () => {
        writeText.mockRejectedValueOnce(
          new Error('Clipboard unavailable'),
        )
  
        render(
          <Calculator calculator={createCalculator()} />,
        )
  
        await act(async () => {
          fireEvent.click(
            screen.getByRole('button', {
              name: 'Copy displayed result',
            }),
          )
        })
  
        expect(
          screen.getByText('Copy unavailable'),
        ).toBeInTheDocument()
      })
  
      it('dismisses copy feedback after two seconds', async () => {
        vi.useFakeTimers()
  
        render(
          <Calculator calculator={createCalculator()} />,
        )
  
        await act(async () => {
          fireEvent.click(
            screen.getByRole('button', {
              name: 'Copy displayed result',
            }),
          )
        })
  
        expect(
          screen.getByText('Copied!'),
        ).toBeInTheDocument()
  
        await act(async () => {
          await vi.advanceTimersByTimeAsync(2000)
        })
  
        expect(
          screen.queryByText('Copied!'),
        ).not.toBeInTheDocument()
      })
  
      it('clears copy feedback when a calculator key is pressed', async () => {
        render(
          <Calculator calculator={createCalculator()} />,
        )
  
        await act(async () => {
          fireEvent.click(
            screen.getByRole('button', {
              name: 'Copy displayed result',
            }),
          )
        })
  
        expect(
          screen.getByText('Copied!'),
        ).toBeInTheDocument()
  
        fireEvent.click(
          screen.getByRole('button', {
            name: '5',
          }),
        )
  
        expect(
          screen.queryByText('Copied!'),
        ).not.toBeInTheDocument()
      })
  
      it('hides previous copy feedback when the display changes', async () => {
        const { rerender } = render(
          <Calculator
            calculator={createCalculator({
              display: '42',
            })}
          />,
        )
  
        await act(async () => {
          fireEvent.click(
            screen.getByRole('button', {
              name: 'Copy displayed result',
            }),
          )
        })
  
        expect(
          screen.getByText('Copied!'),
        ).toBeInTheDocument()
  
        rerender(
          <Calculator
            calculator={createCalculator({
              display: '5',
            })}
          />,
        )
  
        expect(
          screen.queryByText('Copied!'),
        ).not.toBeInTheDocument()
      })
    })
  })
  