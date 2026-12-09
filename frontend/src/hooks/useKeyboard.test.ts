import {
    act,
    renderHook,
  } from '@testing-library/react'
  
  import {
    afterEach,
    describe,
    expect,
    it,
    vi,
  } from 'vitest'
  
  import { useKeyboard } from './useKeyboard'
  import type { useCalculator } from './useCalculator'
  
  type Calculator = ReturnType<typeof useCalculator>
  
  function createCalculator(
    isLoading = false,
  ) {
    return {
      display: '0',
      displayMode: 'INPUT',
      expression: '',
      operation: null,
      isLoading,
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
    } satisfies Calculator
  }
  
  function pressKey(
    key: string,
    options: KeyboardEventInit = {},
    target: EventTarget = window,
  ) {
    const event = new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
      ...options,
    })
  
    act(() => {
      target.dispatchEvent(event)
    })
  
    return event
  }
  
  describe('useKeyboard', () => {
    afterEach(() => {
      document
        .querySelectorAll('[data-keyboard-test]')
        .forEach((element) => element.remove())
    })
  
    describe('number input', () => {
      it.each([
        '0', '1', '2', '3', '4',
        '5', '6', '7', '8', '9',
      ])(
        'accepts digit %s',
        (digit) => {
          const calculator = createCalculator()
  
          renderHook(() => useKeyboard(calculator))
  
          const event = pressKey(digit)
  
          expect(
            calculator.inputDigit,
          ).toHaveBeenCalledWith(digit)
  
          expect(event.defaultPrevented).toBe(true)
        },
      )
  
      it('accepts a decimal point', () => {
        const calculator = createCalculator()
  
        renderHook(() => useKeyboard(calculator))
  
        pressKey('.')
  
        expect(
          calculator.inputDecimal,
        ).toHaveBeenCalledTimes(1)
      })
  
      it('accepts a comma as decimal input', () => {
        const calculator = createCalculator()
  
        renderHook(() => useKeyboard(calculator))
  
        pressKey(',')
  
        expect(
          calculator.inputDecimal,
        ).toHaveBeenCalledTimes(1)
      })
    })
  
    describe('binary operations', () => {
      it.each([
        ['+', 'add'],
        ['-', 'subtract'],
        ['*', 'multiply'],
        ['/', 'divide'],
        ['^', 'power'],
      ])(
        'maps %s to %s',
        (key, operation) => {
          const calculator = createCalculator()
  
          renderHook(() => useKeyboard(calculator))
  
          pressKey(key)
  
          expect(
            calculator.selectOperation,
          ).toHaveBeenCalledWith(operation)
        },
      )
    })
  
    describe('unary operations', () => {
      it('supports percentage calculation', () => {
        const calculator = createCalculator()
  
        renderHook(() => useKeyboard(calculator))
  
        pressKey('%')
  
        expect(
          calculator.applyUnary,
        ).toHaveBeenCalledWith('percentage')
      })
  
      it.each(['r', 'R'])(
        'supports square root using %s',
        (key) => {
          const calculator = createCalculator()
  
          renderHook(() => useKeyboard(calculator))
  
          pressKey(key)
  
          expect(
            calculator.applyUnary,
          ).toHaveBeenCalledWith('sqrt')
        },
      )
  
      it.each(['n', 'N'])(
        'supports sign toggling using %s',
        (key) => {
          const calculator = createCalculator()
  
          renderHook(() => useKeyboard(calculator))
  
          pressKey(key)
  
          expect(
            calculator.toggleSign,
          ).toHaveBeenCalledTimes(1)
        },
      )
    })
  
    describe('calculation controls', () => {
      it.each(['Enter', '='])(
        'calculates the result using %s',
        (key) => {
          const calculator = createCalculator()
  
          renderHook(() => useKeyboard(calculator))
  
          pressKey(key)
  
          expect(
            calculator.equals,
          ).toHaveBeenCalledTimes(1)
        },
      )
  
      it.each(['Escape', 'Delete'])(
        'clears the calculator using %s',
        (key) => {
          const calculator = createCalculator()
  
          renderHook(() => useKeyboard(calculator))
  
          pressKey(key)
  
          expect(
            calculator.clear,
          ).toHaveBeenCalledTimes(1)
        },
      )
  
      it('supports backspace', () => {
        const calculator = createCalculator()
  
        renderHook(() => useKeyboard(calculator))
  
        pressKey('Backspace')
  
        expect(
          calculator.backspace,
        ).toHaveBeenCalledTimes(1)
      })
  
      it.each(['a', 'A'])(
        'recalls the last answer using %s',
        (key) => {
          const calculator = createCalculator()
  
          renderHook(() => useKeyboard(calculator))
  
          pressKey(key)
  
          expect(
            calculator.recallAnswer,
          ).toHaveBeenCalledTimes(1)
        },
      )
    })
  
    describe('input protection', () => {
      it('ignores unsupported keyboard keys', () => {
        const calculator = createCalculator()
  
        renderHook(() => useKeyboard(calculator))
  
        const event = pressKey('z')
  
        expect(
          calculator.inputDigit,
        ).not.toHaveBeenCalled()
  
        expect(
          calculator.equals,
        ).not.toHaveBeenCalled()
  
        expect(event.defaultPrevented).toBe(false)
      })
  
      it('ignores input while a calculation is loading', () => {
        const calculator = createCalculator(true)
  
        renderHook(() => useKeyboard(calculator))
  
        pressKey('5')
        pressKey('+')
        pressKey('Enter')
        pressKey('Escape')
  
        expect(
          calculator.inputDigit,
        ).not.toHaveBeenCalled()
  
        expect(
          calculator.selectOperation,
        ).not.toHaveBeenCalled()
  
        expect(
          calculator.equals,
        ).not.toHaveBeenCalled()
  
        expect(
          calculator.clear,
        ).not.toHaveBeenCalled()
      })
  
      it.each([
        { metaKey: true },
        { ctrlKey: true },
        { altKey: true },
      ])(
        'preserves modified browser shortcuts',
        (options) => {
          const calculator = createCalculator()
  
          renderHook(() => useKeyboard(calculator))
  
          const event = pressKey('a', options)
  
          expect(
            calculator.recallAnswer,
          ).not.toHaveBeenCalled()
  
          expect(event.defaultPrevented).toBe(false)
        },
      )
  
      it('ignores keyboard composition events', () => {
        const calculator = createCalculator()
  
        renderHook(() => useKeyboard(calculator))
  
        pressKey('5', {
          isComposing: true,
        })
  
        expect(
          calculator.inputDigit,
        ).not.toHaveBeenCalled()
      })
  
      it('ignores already prevented events', () => {
        const calculator = createCalculator()
  
        renderHook(() => useKeyboard(calculator))
  
        const event = new KeyboardEvent('keydown', {
          key: '5',
          bubbles: true,
          cancelable: true,
        })
  
        event.preventDefault()
  
        act(() => {
          window.dispatchEvent(event)
        })
  
        expect(
          calculator.inputDigit,
        ).not.toHaveBeenCalled()
      })
  
      it('ignores repeated operation keys', () => {
        const calculator = createCalculator()
  
        renderHook(() => useKeyboard(calculator))
  
        pressKey('+', { repeat: true })
        pressKey('Enter', { repeat: true })
  
        expect(
          calculator.selectOperation,
        ).not.toHaveBeenCalled()
  
        expect(
          calculator.equals,
        ).not.toHaveBeenCalled()
      })
  
      it('allows repeated digit input', () => {
        const calculator = createCalculator()
  
        renderHook(() => useKeyboard(calculator))
  
        pressKey('5', { repeat: true })
  
        expect(
          calculator.inputDigit,
        ).toHaveBeenCalledWith('5')
      })
  
      it('allows repeated backspace input', () => {
        const calculator = createCalculator()
  
        renderHook(() => useKeyboard(calculator))
  
        pressKey('Backspace', { repeat: true })
  
        expect(
          calculator.backspace,
        ).toHaveBeenCalledTimes(1)
      })
    })
  
    describe('editable elements and keyboard focus', () => {
      it.each([
        'input',
        'textarea',
        'select',
      ])(
        'does not intercept input inside %s',
        (tag) => {
          const calculator = createCalculator()
  
          renderHook(() => useKeyboard(calculator))
  
          const element = document.createElement(tag)
  
          element.setAttribute(
            'data-keyboard-test',
            '',
          )
  
          document.body.appendChild(element)
  
          const event = pressKey(
            '5',
            {},
            element,
          )
  
          expect(
            calculator.inputDigit,
          ).not.toHaveBeenCalled()
  
          expect(event.defaultPrevented).toBe(false)
        },
      )
  
      it('does not intercept contenteditable input', () => {
        const calculator = createCalculator()
  
        renderHook(() => useKeyboard(calculator))
  
        const element = document.createElement('div')
  
        element.setAttribute(
          'data-keyboard-test',
          '',
        )
  
        element.contentEditable = 'true'
  
        Object.defineProperty(
          element,
          'isContentEditable',
          {
            configurable: true,
            value: true,
          },
        )
  
        document.body.appendChild(element)
  
        pressKey('5', {}, element)
  
        expect(
          calculator.inputDigit,
        ).not.toHaveBeenCalled()
      })
  
      it('preserves Enter activation for keyboard-focused buttons', () => {
        const calculator = createCalculator()
  
        renderHook(() => useKeyboard(calculator))
  
        const button = document.createElement('button')
  
        button.setAttribute(
          'data-keyboard-test',
          '',
        )
  
        document.body.appendChild(button)
  
        button.focus()
  
        vi.spyOn(
          button,
          'matches',
        ).mockReturnValue(true)
  
        const event = pressKey(
          'Enter',
          {},
          button,
        )
  
        expect(
          calculator.equals,
        ).not.toHaveBeenCalled()
  
        expect(event.defaultPrevented).toBe(false)
      })
  
      it('allows calculation after pointer-based button focus', () => {
        const calculator = createCalculator()
  
        renderHook(() => useKeyboard(calculator))
  
        const button = document.createElement('button')
  
        button.setAttribute(
          'data-keyboard-test',
          '',
        )
  
        document.body.appendChild(button)
  
        button.focus()
  
        expect(
          document.activeElement,
        ).toBe(button)
  
        act(() => {
          button.dispatchEvent(
            new Event('pointerup', {
              bubbles: true,
            }),
          )
        })
  
        expect(
          document.activeElement,
        ).not.toBe(button)
  
        pressKey('Enter')
  
        expect(
          calculator.equals,
        ).toHaveBeenCalledTimes(1)
      })
  
      it('allows Enter on a pointer-focused control', () => {
        const calculator = createCalculator()
  
        renderHook(() => useKeyboard(calculator))
  
        const button = document.createElement('button')
  
        button.setAttribute(
          'data-keyboard-test',
          '',
        )
  
        document.body.appendChild(button)
  
        vi.spyOn(
          button,
          'matches',
        ).mockReturnValue(false)
  
        const event = pressKey(
          'Enter',
          {},
          button,
        )
  
        expect(
          calculator.equals,
        ).toHaveBeenCalledTimes(1)
  
        expect(event.defaultPrevented).toBe(true)
      })
    })
  
    describe('event listener lifecycle', () => {
      it('removes keyboard listeners after unmounting', () => {
        const calculator = createCalculator()
  
        const { unmount } = renderHook(
          () => useKeyboard(calculator),
        )
  
        unmount()
  
        pressKey('5')
  
        expect(
          calculator.inputDigit,
        ).not.toHaveBeenCalled()
      })
  
      it('uses the latest calculator state after rerendering', () => {
        const firstCalculator = createCalculator()
        const nextCalculator = createCalculator()
  
        const { rerender } = renderHook(
          ({ calculator }) =>
            useKeyboard(calculator),
          {
            initialProps: {
              calculator: firstCalculator,
            },
          },
        )
  
        rerender({
          calculator: nextCalculator,
        })
  
        pressKey('5')
  
        expect(
          firstCalculator.inputDigit,
        ).not.toHaveBeenCalled()
  
        expect(
          nextCalculator.inputDigit,
        ).toHaveBeenCalledWith('5')
      })
    })
  })
  