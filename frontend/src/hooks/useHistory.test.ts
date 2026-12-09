import { act, renderHook } from '@testing-library/react'
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import { useHistory } from './useHistory'
import type { HistoryEntry } from '../types/calculator'

const STORAGE_KEY = 'forma-calculation-history'

function createEntry(
  id: string,
  result = 10,
): HistoryEntry {
  return {
    id,
    expression: '5 + 5',
    result,
    createdAt: '2026-12-09T10:00:00.000Z',
  }
}

describe('useHistory', () => {
  describe('initialization', () => {
    it('starts with an empty history', () => {
      const { result } = renderHook(
        () => useHistory(),
      )

      expect(result.current.history).toEqual([])
    })

    it('loads saved history from localStorage', () => {
      const entries = [
        createEntry('1'),
        createEntry('2', 20),
      ]

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(entries),
      )

      const { result } = renderHook(
        () => useHistory(),
      )

      expect(result.current.history).toEqual(entries)
    })

    it('handles malformed JSON in localStorage', () => {
      localStorage.setItem(
        STORAGE_KEY,
        'invalid JSON',
      )

      const { result } = renderHook(
        () => useHistory(),
      )

      expect(result.current.history).toEqual([])
    })

    it('rejects stored values that are not arrays', () => {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ result: 10 }),
      )

      const { result } = renderHook(
        () => useHistory(),
      )

      expect(result.current.history).toEqual([])
    })

    it('rejects null stored values', () => {
      localStorage.setItem(STORAGE_KEY, 'null')

      const { result } = renderHook(
        () => useHistory(),
      )

      expect(result.current.history).toEqual([])
    })

    it('filters invalid history entries', () => {
      const validEntry = createEntry('valid')

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify([
          validEntry,
          null,
          {},
          'invalid',
          {
            ...createEntry('bad-id'),
            id: 123,
          },
          {
            ...createEntry('bad-expression'),
            expression: 123,
          },
          {
            ...createEntry('bad-result'),
            result: '10',
          },
          {
            ...createEntry('bad-date'),
            createdAt: 'invalid-date',
          },
        ]),
      )

      const { result } = renderHook(
        () => useHistory(),
      )

      expect(result.current.history).toEqual([
        validEntry,
      ])
    })

    it('handles unavailable localStorage reads', () => {
      vi.spyOn(
        Storage.prototype,
        'getItem',
      ).mockImplementation(() => {
        throw new Error('Storage unavailable')
      })

      const { result } = renderHook(
        () => useHistory(),
      )

      expect(result.current.history).toEqual([])
    })
  })

  describe('adding entries', () => {
    it('adds a calculation to history', () => {
      const { result } = renderHook(
        () => useHistory(),
      )

      const entry = createEntry('1')

      act(() => {
        result.current.addEntry(entry)
      })

      expect(result.current.history).toEqual([
        entry,
      ])
    })

    it('places the newest calculation first', () => {
      const { result } = renderHook(
        () => useHistory(),
      )

      const first = createEntry('1')
      const second = createEntry('2', 20)

      act(() => {
        result.current.addEntry(first)
      })

      act(() => {
        result.current.addEntry(second)
      })

      expect(result.current.history).toEqual([
        second,
        first,
      ])
    })

    it('limits history to fifty entries', () => {
      const { result } = renderHook(
        () => useHistory(),
      )

      act(() => {
        for (let i = 0; i < 55; i++) {
          result.current.addEntry(
            createEntry(String(i), i),
          )
        }
      })

      expect(result.current.history).toHaveLength(50)

      expect(result.current.history[0].id).toBe('54')

      expect(
        result.current.history[49].id,
      ).toBe('5')
    })

    it('supports zero and negative results', () => {
      const { result } = renderHook(
        () => useHistory(),
      )

      act(() => {
        result.current.addEntry(
          createEntry('zero', 0),
        )

        result.current.addEntry(
          createEntry('negative', -10),
        )
      })

      expect(result.current.history).toHaveLength(2)

      expect(
        result.current.history[0].result,
      ).toBe(-10)

      expect(
        result.current.history[1].result,
      ).toBe(0)
    })
  })

  describe('removing and clearing history', () => {
    it('removes an individual entry by ID', () => {
      const { result } = renderHook(
        () => useHistory(),
      )

      const first = createEntry('1')
      const second = createEntry('2')

      act(() => {
        result.current.addEntry(first)
        result.current.addEntry(second)
      })

      act(() => {
        result.current.removeEntry('1')
      })

      expect(result.current.history).toEqual([
        second,
      ])
    })

    it('ignores removal of an unknown entry', () => {
      const { result } = renderHook(
        () => useHistory(),
      )

      const entry = createEntry('1')

      act(() => {
        result.current.addEntry(entry)
      })

      act(() => {
        result.current.removeEntry('unknown')
      })

      expect(result.current.history).toEqual([
        entry,
      ])
    })

    it('clears all history entries', () => {
      const { result } = renderHook(
        () => useHistory(),
      )

      act(() => {
        result.current.addEntry(createEntry('1'))
        result.current.addEntry(createEntry('2'))
      })

      act(() => {
        result.current.clearHistory()
      })

      expect(result.current.history).toEqual([])
    })
  })

  describe('localStorage persistence', () => {
    it('persists new calculations', () => {
      const { result } = renderHook(
        () => useHistory(),
      )

      const entry = createEntry('1')

      act(() => {
        result.current.addEntry(entry)
      })

      expect(
        JSON.parse(
          localStorage.getItem(STORAGE_KEY) ?? '[]',
        ),
      ).toEqual([entry])
    })

    it('preserves history after remounting', () => {
      const firstHook = renderHook(
        () => useHistory(),
      )

      const entry = createEntry('1')

      act(() => {
        firstHook.result.current.addEntry(entry)
      })

      firstHook.unmount()

      const secondHook = renderHook(
        () => useHistory(),
      )

      expect(
        secondHook.result.current.history,
      ).toEqual([entry])
    })

    it('persists removal of individual entries', () => {
      const { result } = renderHook(
        () => useHistory(),
      )

      const first = createEntry('1')
      const second = createEntry('2')

      act(() => {
        result.current.addEntry(first)
        result.current.addEntry(second)
      })

      act(() => {
        result.current.removeEntry('1')
      })

      expect(
        JSON.parse(
          localStorage.getItem(STORAGE_KEY) ?? '[]',
        ),
      ).toEqual([second])
    })

    it('persists cleared history', () => {
      const { result } = renderHook(
        () => useHistory(),
      )

      act(() => {
        result.current.addEntry(createEntry('1'))
      })

      act(() => {
        result.current.clearHistory()
      })

      expect(
        JSON.parse(
          localStorage.getItem(STORAGE_KEY) ?? '[]',
        ),
      ).toEqual([])
    })

    it('remains functional when storage writes fail', () => {
      vi.spyOn(
        Storage.prototype,
        'setItem',
      ).mockImplementation(() => {
        throw new Error('Storage quota exceeded')
      })

      const { result } = renderHook(
        () => useHistory(),
      )

      const entry = createEntry('1')

      act(() => {
        result.current.addEntry(entry)
      })

      expect(result.current.history).toEqual([
        entry,
      ])
    })
  })
})
