import { describe, expect, it } from 'vitest'
import { formatError } from './formatError'

describe('formatError', () => {
  it('formats division by zero errors', () => {
    expect(
      formatError('division by zero is not allowed'),
    ).toBe('Cannot divide by zero.')
  })

  it('handles alternative division error messages', () => {
    expect(
      formatError('Cannot divide by zero'),
    ).toBe('Cannot divide by zero.')
  })

  it('formats negative square root errors', () => {
    expect(
      formatError(
        'square root of a negative number is not allowed',
      ),
    ).toBe(
      'Cannot calculate the square root of a negative number.',
    )
  })

  it('handles abbreviated square root errors', () => {
    expect(
      formatError('sqrt of negative number'),
    ).toBe(
      'Cannot calculate the square root of a negative number.',
    )
  })

  it('formats non-finite result errors', () => {
    expect(
      formatError(
        'calculation produced a non-finite result',
      ),
    ).toBe(
      'The result is too large or mathematically undefined.',
    )
  })

  it('formats overflow errors', () => {
    expect(formatError('numeric overflow')).toBe(
      'The result is too large or mathematically undefined.',
    )
  })

  it('formats undefined result errors', () => {
    expect(formatError('undefined result')).toBe(
      'The result is too large or mathematically undefined.',
    )
  })

  it('formats timeout errors', () => {
    expect(formatError('Request timeout')).toBe(
      'The request took too long. Please try again.',
    )
  })

  it('formats timed out errors', () => {
    expect(formatError('Request timed out.')).toBe(
      'The request took too long. Please try again.',
    )
  })

  it('formats connection errors', () => {
    expect(
      formatError('Unable to connect to the API'),
    ).toBe(
      'Unable to connect to the calculator service. Please try again.',
    )
  })

  it('formats failed fetch errors', () => {
    expect(formatError('Failed to fetch')).toBe(
      'Unable to connect to the calculator service. Please try again.',
    )
  })

  it('formats network errors', () => {
    expect(formatError('Network error')).toBe(
      'Unable to connect to the calculator service. Please try again.',
    )
  })

  it('formats invalid response errors', () => {
    expect(formatError('Invalid response')).toBe(
      'Something went wrong. Please try again.',
    )
  })

  it('formats invalid calculation results', () => {
    expect(
      formatError('Invalid calculation result'),
    ).toBe(
      'Something went wrong. Please try again.',
    )
  })

  it('formats unexpected errors', () => {
    expect(formatError('Unexpected error')).toBe(
      'Something went wrong. Please try again.',
    )
  })

  it('formats failed requests', () => {
    expect(
      formatError('Request failed with status 500'),
    ).toBe(
      'Something went wrong. Please try again.',
    )
  })

  it('handles uppercase error messages', () => {
    expect(formatError('DIVISION BY ZERO')).toBe(
      'Cannot divide by zero.',
    )
  })

  it('preserves unknown error messages', () => {
    expect(formatError('Custom error')).toBe(
      'Custom error',
    )
  })

  it('trims unknown error messages', () => {
    expect(formatError('  Custom error  ')).toBe(
      'Custom error',
    )
  })

  it('handles empty error messages', () => {
    expect(formatError('')).toBe(
      'Something went wrong. Please try again.',
    )
  })

  it('handles whitespace-only error messages', () => {
    expect(formatError('   ')).toBe(
      'Something went wrong. Please try again.',
    )
  })
})
