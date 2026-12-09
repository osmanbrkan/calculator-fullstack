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
  
  import { History } from './History'
  import type { HistoryEntry } from '../types/calculator'
  
  const entries: HistoryEntry[] = [
    {
      id: '1',
      expression: '12 + 8',
      result: 20,
      createdAt: '2026-12-09T10:00:00.000Z',
    },
    {
      id: '2',
      expression: '5 × 4',
      result: 20,
      createdAt: '2026-12-09T09:00:00.000Z',
    },
    {
      id: '3',
      expression: '10 ÷ 2',
      result: 5,
      createdAt: '2026-12-09T08:00:00.000Z',
    },
  ]
  
  function createProps(
    historyEntries: HistoryEntry[] = entries,
    disabled = false,
  ) {
    return {
      entries: historyEntries,
      onReuse: vi.fn(),
      onRemove: vi.fn(),
      onClear: vi.fn(),
      disabled,
    }
  }
  
  const writeText = vi.fn()
  
  describe('History', () => {
    beforeEach(() => {
      writeText.mockReset()
      writeText.mockResolvedValue(undefined)
  
      vi.stubGlobal('navigator', {
        ...window.navigator,
        clipboard: { writeText },
      })
    })
  
    describe('rendering', () => {
      it('renders the History heading', () => {
        render(<History {...createProps()} />)
  
        expect(
          screen.getByRole('heading', {
            name: 'History',
          }),
        ).toBeInTheDocument()
      })
  
      it('renders an empty state without calculations', () => {
        render(<History {...createProps([])} />)
  
        expect(
          screen.getByText('A fresh start.'),
        ).toBeInTheDocument()
  
        expect(
          screen.getByText(
            'Your completed calculations will appear here.',
          ),
        ).toBeInTheDocument()
      })
  
      it('does not display clear history when empty', () => {
        render(<History {...createProps([])} />)
  
        expect(
          screen.queryByRole('button', {
            name: 'Clear history',
          }),
        ).not.toBeInTheDocument()
      })
  
      it('renders all history entries', () => {
        render(<History {...createProps()} />)
  
        expect(
          screen.getAllByRole('listitem'),
        ).toHaveLength(3)
      })
  
      it('renders calculation expressions', () => {
        render(<History {...createProps()} />)
  
        for (const entry of entries) {
          expect(
            screen.getByText(entry.expression),
          ).toBeInTheDocument()
        }
      })
  
      it('renders calculation results', () => {
        render(<History {...createProps()} />)
  
        const items = screen.getAllByRole('listitem')
  
        expect(
          within(items[0]).getByText('20'),
        ).toBeInTheDocument()
  
        expect(
          within(items[2]).getByText('5'),
        ).toBeInTheDocument()
      })
  
      it('preserves the supplied entry order', () => {
        render(<History {...createProps()} />)
  
        const items = screen.getAllByRole('listitem')
  
        expect(items[0]).toHaveTextContent('12 + 8')
        expect(items[1]).toHaveTextContent('5 × 4')
        expect(items[2]).toHaveTextContent('10 ÷ 2')
      })
  
      it('formats floating-point results', () => {
        render(
          <History
            {...createProps([
              {
                id: 'decimal',
                expression: '0.1 + 0.2',
                result: 0.1 + 0.2,
                createdAt: '2026-12-09T10:00:00.000Z',
              },
            ])}
          />,
        )
  
        expect(
          screen.getByText('0.3', { exact: true }),
        ).toBeInTheDocument()
      })
  
      it('formats large results in scientific notation', () => {
        render(
          <History
            {...createProps([
              {
                id: 'large',
                expression: '10 ^ 30',
                result: 1e30,
                createdAt: '2026-12-09T10:00:00.000Z',
              },
            ])}
          />,
        )
  
        expect(
          screen.getByText('1e+30', { exact: true }),
        ).toBeInTheDocument()
      })
    })
  
    describe('history interactions', () => {
      it('reuses a selected calculation result', async () => {
        const props = createProps()
        const user = userEvent.setup()
  
        render(<History {...props} />)
  
        await user.click(
          screen.getByRole('button', {
            name: 'Reuse result 5',
          }),
        )
  
        expect(props.onReuse).toHaveBeenCalledWith(5)
      })
  
      it('disables result reuse while calculating', () => {
        render(
          <History {...createProps(entries, true)} />,
        )
  
        const reuseButtons = screen.getAllByRole(
          'button',
          { name: /Reuse result/ },
        )
  
        for (const button of reuseButtons) {
          expect(button).toBeDisabled()
        }
      })
  
      it('removes the selected history entry', async () => {
        const props = createProps()
        const user = userEvent.setup()
  
        render(<History {...props} />)
  
        await user.click(
          screen.getByRole('button', {
            name: 'Remove calculation 12 + 8',
          }),
        )
  
        expect(
          props.onRemove,
        ).toHaveBeenCalledWith('1')
      })
  
      it('clears all calculation history', () => {
        const props = createProps()
  
        render(<History {...props} />)
  
        fireEvent.click(
          screen.getByRole('button', {
            name: 'Clear history',
          }),
        )
  
        expect(
          props.onClear,
        ).toHaveBeenCalledTimes(1)
      })
  
      it('updates the list when entries change', () => {
        const props = createProps()
  
        const { rerender } = render(
          <History {...props} />,
        )
  
        expect(
          screen.getAllByRole('listitem'),
        ).toHaveLength(3)
  
        rerender(
          <History
            {...props}
            entries={[entries[0]]}
          />,
        )
  
        expect(
          screen.getAllByRole('listitem'),
        ).toHaveLength(1)
      })
  
      it('returns to the empty state when history is cleared', () => {
        const props = createProps()
  
        const { rerender } = render(
          <History {...props} />,
        )
  
        rerender(
          <History {...props} entries={[]} />,
        )
  
        expect(
          screen.getByText('A fresh start.'),
        ).toBeInTheDocument()
  
        expect(
          screen.queryByRole('list'),
        ).not.toBeInTheDocument()
      })
    })
  
    describe('clipboard functionality', () => {
      it('copies the selected history result', async () => {
        render(<History {...createProps()} />)
  
        const items = screen.getAllByRole('listitem')
  
        await act(async () => {
          fireEvent.click(
            within(items[2]).getByRole('button', {
              name: 'Copy result',
            }),
          )
        })
  
        expect(writeText).toHaveBeenCalledWith('5')
  
        expect(
          screen.getByText('Result copied.'),
        ).toBeInTheDocument()
      })
  
      it('handles clipboard failures', async () => {
        writeText.mockRejectedValueOnce(
          new Error('Clipboard unavailable'),
        )
  
        render(<History {...createProps()} />)
  
        const firstItem = screen.getAllByRole(
          'listitem',
        )[0]
  
        await act(async () => {
          fireEvent.click(
            within(firstItem).getByRole('button', {
              name: 'Copy result',
            }),
          )
        })
  
        expect(
          screen.getByText(
            'Unable to copy the result.',
          ),
        ).toBeInTheDocument()
      })
  
      it('shows confirmation after clearing history', () => {
        render(<History {...createProps()} />)
  
        fireEvent.click(
          screen.getByRole('button', {
            name: 'Clear history',
          }),
        )
  
        expect(
          screen.getByText('History cleared.'),
        ).toBeInTheDocument()
      })
  
      it('automatically dismisses copy feedback', async () => {
        vi.useFakeTimers()
  
        render(<History {...createProps()} />)
  
        const firstItem = screen.getAllByRole(
          'listitem',
        )[0]
  
        await act(async () => {
          fireEvent.click(
            within(firstItem).getByRole('button', {
              name: 'Copy result',
            }),
          )
        })
  
        expect(
          screen.getByText('Result copied.'),
        ).toBeInTheDocument()
  
        await act(async () => {
          await vi.advanceTimersByTimeAsync(3000)
        })
  
        expect(
          screen.queryByText('Result copied.'),
        ).not.toBeInTheDocument()
      })
  
      it('copies a result without modifying its precision', async () => {
        const preciseResult = 1 / 3
  
        render(
          <History
            {...createProps([
              {
                id: 'precise',
                expression: '1 ÷ 3',
                result: preciseResult,
                createdAt: '2026-12-09T10:00:00.000Z',
              },
            ])}
          />,
        )
  
        await act(async () => {
          fireEvent.click(
            screen.getByRole('button', {
              name: 'Copy result',
            }),
          )
        })
  
        expect(
          writeText,
        ).toHaveBeenCalledWith(
          String(preciseResult),
        )
      })
    })
  })
  