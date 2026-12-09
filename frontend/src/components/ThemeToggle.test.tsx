import {
    render,
    screen,
  } from '@testing-library/react'
  
  import userEvent from '@testing-library/user-event'
  
  import {
    describe,
    expect,
    it,
    vi,
  } from 'vitest'
  
  import { ThemeToggle } from './ThemeToggle'
  
  describe('ThemeToggle', () => {
    it('renders the theme toggle in light mode', () => {
      render(
        <ThemeToggle
          theme="light"
          onToggle={vi.fn()}
        />,
      )
  
      expect(
        screen.getByRole('button', {
          name: 'Switch to dark mode',
        }),
      ).toBeInTheDocument()
    })
  
    it('renders the theme toggle in dark mode', () => {
      render(
        <ThemeToggle
          theme="dark"
          onToggle={vi.fn()}
        />,
      )
  
      expect(
        screen.getByRole('button', {
          name: 'Switch to light mode',
        }),
      ).toBeInTheDocument()
    })
  
    it('calls onToggle when clicked in light mode', async () => {
      const onToggle = vi.fn()
      const user = userEvent.setup()
  
      render(
        <ThemeToggle
          theme="light"
          onToggle={onToggle}
        />,
      )
  
      await user.click(
        screen.getByRole('button', {
          name: 'Switch to dark mode',
        }),
      )
  
      expect(onToggle).toHaveBeenCalledTimes(1)
    })
  
    it('calls onToggle when clicked in dark mode', async () => {
      const onToggle = vi.fn()
      const user = userEvent.setup()
  
      render(
        <ThemeToggle
          theme="dark"
          onToggle={onToggle}
        />,
      )
  
      await user.click(
        screen.getByRole('button', {
          name: 'Switch to light mode',
        }),
      )
  
      expect(onToggle).toHaveBeenCalledTimes(1)
    })
  
    it('updates the accessible label when the theme changes', () => {
      const onToggle = vi.fn()
  
      const { rerender } = render(
        <ThemeToggle
          theme="light"
          onToggle={onToggle}
        />,
      )
  
      rerender(
        <ThemeToggle
          theme="dark"
          onToggle={onToggle}
        />,
      )
  
      expect(
        screen.getByRole('button', {
          name: 'Switch to light mode',
        }),
      ).toBeInTheDocument()
  
      expect(
        screen.queryByRole('button', {
          name: 'Switch to dark mode',
        }),
      ).not.toBeInTheDocument()
    })
  
    it('supports keyboard activation', async () => {
      const onToggle = vi.fn()
      const user = userEvent.setup()
  
      render(
        <ThemeToggle
          theme="light"
          onToggle={onToggle}
        />,
      )
  
      await user.tab()
  
      expect(
        screen.getByRole('button', {
          name: 'Switch to dark mode',
        }),
      ).toHaveFocus()
  
      await user.keyboard('{Enter}')
  
      expect(onToggle).toHaveBeenCalledTimes(1)
    })
  
    it('provides a descriptive title', () => {
      render(
        <ThemeToggle
          theme="light"
          onToggle={vi.fn()}
        />,
      )
  
      expect(
        screen.getByRole('button'),
      ).toHaveAttribute(
        'title',
        'Switch to dark mode',
      )
    })
  })
  