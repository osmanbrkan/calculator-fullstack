import {
    render,
    screen,
  } from '@testing-library/react'
  
  import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
  } from 'vitest'
  
  import { ApiStatus } from './ApiStatus'
  import { useApiHealth } from '../hooks/useApiHealth'
  
  vi.mock('../hooks/useApiHealth', () => ({
    useApiHealth: vi.fn(),
  }))
  
  const useApiHealthMock = vi.mocked(useApiHealth)
  
  describe('ApiStatus', () => {
    beforeEach(() => {
      useApiHealthMock.mockReset()
      useApiHealthMock.mockReturnValue('online')
    })
  
    it('displays a connecting status while checking', () => {
      useApiHealthMock.mockReturnValue('checking')
  
      render(<ApiStatus />)
  
      expect(
        screen.getByRole('status'),
      ).toHaveTextContent('Connecting')
    })
  
    it('displays API Online when connected', () => {
      useApiHealthMock.mockReturnValue('online')
  
      render(<ApiStatus />)
  
      expect(
        screen.getByRole('status'),
      ).toHaveTextContent('API Online')
    })
  
    it('displays API Offline when disconnected', () => {
      useApiHealthMock.mockReturnValue('offline')
  
      render(<ApiStatus />)
  
      expect(
        screen.getByRole('status'),
      ).toHaveTextContent('API Offline')
    })
  
    it('updates when the API goes offline', () => {
      useApiHealthMock.mockReturnValue('online')
  
      const { rerender } = render(<ApiStatus />)
  
      expect(
        screen.getByRole('status'),
      ).toHaveTextContent('API Online')
  
      useApiHealthMock.mockReturnValue('offline')
  
      rerender(<ApiStatus />)
  
      expect(
        screen.getByRole('status'),
      ).toHaveTextContent('API Offline')
    })
  
    it('updates when the API connection recovers', () => {
      useApiHealthMock.mockReturnValue('offline')
  
      const { rerender } = render(<ApiStatus />)
  
      useApiHealthMock.mockReturnValue('online')
  
      rerender(<ApiStatus />)
  
      expect(
        screen.getByRole('status'),
      ).toHaveTextContent('API Online')
    })
  
    it('provides accessible status announcements', () => {
      render(<ApiStatus />)
  
      expect(
        screen.getByRole('status'),
      ).toHaveAttribute('aria-live', 'polite')
    })
  
    it('provides a descriptive connection status title', () => {
      render(<ApiStatus />)
  
      expect(
        screen.getByRole('status'),
      ).toHaveAttribute(
        'title',
        'Calculator API connection status',
      )
    })
  })
  