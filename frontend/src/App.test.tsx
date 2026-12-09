import {
    fireEvent,
    render,
    screen,
    waitFor,
    within,
  } from '@testing-library/react'
  
  import userEvent from '@testing-library/user-event'
  
  import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
  } from 'vitest'
  
  import App from './App'
  
  import {
    calculate,
    checkHealth,
  } from './services/calculatorApi'
  
  vi.mock('./services/calculatorApi', () => ({
    calculate: vi.fn(),
    checkHealth: vi.fn(),
  }))
  
  const calculateMock = vi.mocked(calculate)
  const checkHealthMock = vi.mocked(checkHealth)
  
  async function clickKeys(keys: string[]) {
    for (const key of keys) {
      fireEvent.click(
        screen.getByRole('button', {
          name: key,
        }),
      )
    }
  }
  
  function calculatorResult() {
    return screen.getByLabelText(
      'Calculation result',
    )
  }
  
  function historyPanel() {
    return screen.getByRole('region', {
      name: 'History',
    })
  }
  
  describe('App integration', () => {
    beforeEach(() => {
      calculateMock.mockReset()
      checkHealthMock.mockReset()
  
      checkHealthMock.mockResolvedValue(true)
  
      calculateMock.mockImplementation(
        async ({ operation, a, b }) => {
          switch (operation) {
            case 'add':
              return { result: a + Number(b) }
  
            case 'subtract':
              return { result: a - Number(b) }
  
            case 'multiply':
              return { result: a * Number(b) }
  
            case 'divide':
              if (b === 0) {
                throw new Error(
                  'division by zero is not allowed',
                )
              }
  
              return { result: a / Number(b) }
  
            case 'power':
              return {
                result: Math.pow(a, Number(b)),
              }
  
            case 'sqrt':
              if (a < 0) {
                throw new Error(
                  'square root of a negative number is not allowed',
                )
              }
  
              return { result: Math.sqrt(a) }
  
            case 'percentage':
              return { result: a / 100 }
          }
        },
      )
    })
  
    afterEach(() => {
      delete document.documentElement.dataset.theme
    })
  
    it('renders the main application interface', async () => {
      render(<App />)
  
      expect(
        screen.getByRole('heading', {
          name: 'Numbers, made simple.',
        }),
      ).toBeInTheDocument()
  
      expect(
        screen.getByRole('heading', {
          name: 'Calculator',
        }),
      ).toBeInTheDocument()
  
      expect(
        screen.getByRole('heading', {
          name: 'History',
        }),
      ).toBeInTheDocument()
  
      await screen.findByText('API Online')
    })
  
    it('displays the initial calculator value', async () => {
      render(<App />)
  
      expect(calculatorResult()).toHaveTextContent('0')
  
      await screen.findByText('API Online')
    })
  
    it('completes a calculation and saves its result to history', async () => {
      render(<App />)
  
      await clickKeys([
        '1',
        '2',
        'Add',
        '8',
        'Equals',
      ])
  
      await waitFor(() => {
        expect(calculatorResult()).toHaveTextContent(
          '20',
        )
      })
  
      expect(
        calculateMock,
      ).toHaveBeenCalledWith({
        operation: 'add',
        a: 12,
        b: 8,
      })
  
      expect(
        within(historyPanel()).getByText('12 + 8'),
      ).toBeInTheDocument()
  
      expect(
        within(historyPanel()).getByText('20'),
      ).toBeInTheDocument()
    })
  
    it('applies mathematical operator precedence', async () => {
      render(<App />)
  
      await clickKeys([
        '2',
        'Add',
        '3',
        'Multiply',
        '4',
        'Equals',
      ])
  
      await waitFor(() => {
        expect(calculatorResult()).toHaveTextContent(
          '14',
        )
      })
  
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
  
      expect(
        within(historyPanel()).getAllByRole('listitem'),
      ).toHaveLength(1)
  
      expect(
        within(historyPanel()).getByText(
          '2 + 3 × 4',
        ),
      ).toBeInTheDocument()
    })
  
    it('supports calculations using the keyboard', async () => {
      const user = userEvent.setup()
  
      render(<App />)
  
      await user.keyboard('12+8{Enter}')
  
      await waitFor(() => {
        expect(calculatorResult()).toHaveTextContent(
          '20',
        )
      })
  
      expect(
        calculateMock,
      ).toHaveBeenCalledWith({
        operation: 'add',
        a: 12,
        b: 8,
      })
    })
  
    it('reuses a result from calculation history', async () => {
      render(<App />)
  
      await clickKeys([
        '1',
        '2',
        'Add',
        '8',
        'Equals',
      ])
  
      await screen.findByRole('button', {
        name: 'Reuse result 20',
      })
  
      fireEvent.click(
        screen.getByRole('button', {
          name: 'All clear',
        }),
      )
  
      expect(calculatorResult()).toHaveTextContent('0')
  
      fireEvent.click(
        screen.getByRole('button', {
          name: 'Reuse result 20',
        }),
      )
  
      expect(calculatorResult()).toHaveTextContent(
        '20',
      )
  
      await clickKeys([
        'Multiply',
        '2',
        'Equals',
      ])
  
      await waitFor(() => {
        expect(calculatorResult()).toHaveTextContent(
          '40',
        )
      })
    })
  
    it('removes an individual history entry', async () => {
      render(<App />)
  
      await clickKeys([
        '5',
        'Add',
        '5',
        'Equals',
      ])
  
      const removeButton =
        await screen.findByRole('button', {
          name: 'Remove calculation 5 + 5',
        })
  
      fireEvent.click(removeButton)
  
      expect(
        within(historyPanel()).queryByRole('listitem'),
      ).not.toBeInTheDocument()
  
      expect(
        screen.getByText('A fresh start.'),
      ).toBeInTheDocument()
    })
  
    it('clears calculation history', async () => {
      render(<App />)
  
      await clickKeys([
        '5',
        'Add',
        '5',
        'Equals',
      ])
  
      const clearButton =
        await screen.findByRole('button', {
          name: 'Clear history',
        })
  
      fireEvent.click(clearButton)
  
      expect(
        screen.getByText('A fresh start.'),
      ).toBeInTheDocument()
  
      expect(
        within(historyPanel()).queryByRole('listitem'),
      ).not.toBeInTheDocument()
    })
  
    it('preserves calculation history after remounting', async () => {
      const firstApp = render(<App />)
  
      await clickKeys([
        '5',
        'Multiply',
        '4',
        'Equals',
      ])
  
      await screen.findByRole('button', {
        name: 'Reuse result 20',
      })
  
      firstApp.unmount()
  
      render(<App />)
  
      expect(
        within(historyPanel()).getByText('5 × 4'),
      ).toBeInTheDocument()
  
      expect(
        screen.getByRole('button', {
          name: 'Reuse result 20',
        }),
      ).toBeInTheDocument()
  
      await screen.findByText('API Online')
    })
  
    it('switches between light and dark themes', async () => {
      const user = userEvent.setup()
  
      render(<App />)
  
      expect(
        document.documentElement.dataset.theme,
      ).toBe('light')
  
      await user.click(
        screen.getByRole('button', {
          name: 'Switch to dark mode',
        }),
      )
  
      expect(
        document.documentElement.dataset.theme,
      ).toBe('dark')
  
      await user.click(
        screen.getByRole('button', {
          name: 'Switch to light mode',
        }),
      )
  
      expect(
        document.documentElement.dataset.theme,
      ).toBe('light')
    })
  
    it('preserves theme preferences after remounting', async () => {
      const user = userEvent.setup()
  
      const firstApp = render(<App />)
  
      await user.click(
        screen.getByRole('button', {
          name: 'Switch to dark mode',
        }),
      )
  
      firstApp.unmount()
  
      render(<App />)
  
      expect(
        document.documentElement.dataset.theme,
      ).toBe('dark')
  
      expect(
        screen.getByRole('button', {
          name: 'Switch to light mode',
        }),
      ).toBeInTheDocument()
  
      await screen.findByText('API Online')
    })
  
    it('handles mathematical errors and allows recovery', async () => {
      render(<App />)
  
      await clickKeys([
        '1',
        '0',
        'Divide',
        '0',
        'Equals',
      ])
  
      expect(
        await screen.findByRole('alert'),
      ).toHaveTextContent('Cannot divide by zero.')
  
      expect(calculatorResult()).toHaveTextContent(
        'Error',
      )
  
      expect(
        within(historyPanel()).queryByRole('listitem'),
      ).not.toBeInTheDocument()
  
      await clickKeys([
        'All clear',
        '5',
        'Add',
        '3',
        'Equals',
      ])
  
      await waitFor(() => {
        expect(calculatorResult()).toHaveTextContent(
          '8',
        )
      })
  
      expect(
        screen.queryByRole('alert'),
      ).not.toBeInTheDocument()
    })
  
    it('displays API Offline when the backend is unavailable', async () => {
      checkHealthMock.mockResolvedValue(false)
  
      render(<App />)
  
      expect(
        await screen.findByText('API Offline'),
      ).toBeInTheDocument()
    })
  
    it('handles network failures during calculation', async () => {
      calculateMock.mockRejectedValueOnce(
        new Error('Unable to connect to the API'),
      )
  
      render(<App />)
  
      await clickKeys([
        '5',
        'Add',
        '5',
        'Equals',
      ])
  
      expect(
        await screen.findByRole('alert'),
      ).toHaveTextContent(
        'Unable to connect to the calculator service. Please try again.',
      )
  
      expect(
        within(historyPanel()).queryByRole('listitem'),
      ).not.toBeInTheDocument()
    })
  
    it('supports keyboard calculation after changing the theme', async () => {
      const user = userEvent.setup()
  
      render(<App />)
  
      await user.click(
        screen.getByRole('button', {
          name: 'Switch to dark mode',
        }),
      )
  
      await user.keyboard('5+4{Enter}')
  
      await waitFor(() => {
        expect(calculatorResult()).toHaveTextContent(
          '9',
        )
      })
  
      expect(
        document.documentElement.dataset.theme,
      ).toBe('dark')
    })
  })
  