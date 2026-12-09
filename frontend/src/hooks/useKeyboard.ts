import { useEffect } from 'react'
import type { useCalculator } from './useCalculator'
import type { BinaryOperation } from '../types/calculator'

const KEYBOARD_OPERATORS: Record<string, BinaryOperation> = {
  '+': 'add',
  '-': 'subtract',
  '*': 'multiply',
  '/': 'divide',
  '^': 'power',
}

export function useKeyboard(
  calculator: ReturnType<typeof useCalculator>,
) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      // Preserve browser and system shortcuts.
      if (
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.isComposing ||
        event.defaultPrevented
      ) {
        return
      }

      const target = event.target

      // Do not interfere with editable elements.
      if (
        target instanceof HTMLElement &&
        (
          target.isContentEditable ||
          target.closest('input, textarea, select')
        )
      ) {
        return
      }

      const key = event.key
      const lowerKey = key.toLowerCase()

      // Preserve keyboard accessibility for controls
      // reached through keyboard navigation.
      if (
        key === 'Enter' &&
        target instanceof HTMLElement &&
        target.closest('button, a[href]') &&
        target.matches(':focus-visible')
      ) {
        return
      }

      const isSupportedKey =
        /^\d$/.test(key) ||
        Object.hasOwn(KEYBOARD_OPERATORS, key) ||
        [
          '.',
          ',',
          '=',
          'enter',
          'escape',
          'delete',
          'backspace',
          '%',
          'r',
          'n',
          'a',
        ].includes(lowerKey)

      if (!isSupportedKey) return

      event.preventDefault()

      if (calculator.isLoading) return

      // Avoid repeated operations while holding a key.
      if (
        event.repeat &&
        !/^\d$/.test(key) &&
        key !== 'Backspace'
      ) {
        return
      }

      if (/^\d$/.test(key)) {
        calculator.inputDigit(key)
        return
      }

      if (Object.hasOwn(KEYBOARD_OPERATORS, key)) {
        calculator.selectOperation(
          KEYBOARD_OPERATORS[key],
        )
        return
      }

      switch (lowerKey) {
        case '.':
        case ',':
          calculator.inputDecimal()
          break

        case 'enter':
        case '=':
          void calculator.equals()
          break

        case 'escape':
        case 'delete':
          calculator.clear()
          break

        case 'backspace':
          calculator.backspace()
          break

        case '%':
          void calculator.applyUnary('percentage')
          break

        case 'r':
          void calculator.applyUnary('sqrt')
          break

        case 'n':
          calculator.toggleSign()
          break

        case 'a':
          calculator.recallAnswer()
          break
      }
    }

    function handlePointerUp(event: PointerEvent) {
      const target = event.target

      if (!(target instanceof Element)) return

      const button = target.closest('button')

      // Release pointer-based focus so Enter can
      // calculate instead of reactivating a button.
      if (
        button instanceof HTMLButtonElement &&
        document.activeElement === button
      ) {
        button.blur()
      }
    }

    window.addEventListener(
      'keydown',
      handleKeyDown,
    )

    window.addEventListener(
      'pointerup',
      handlePointerUp,
    )

    return () => {
      window.removeEventListener(
        'keydown',
        handleKeyDown,
      )

      window.removeEventListener(
        'pointerup',
        handlePointerUp,
      )
    }
  }, [calculator])
}
