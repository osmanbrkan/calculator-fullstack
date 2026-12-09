import { describe, expect, it } from 'vitest'
import { formatNumber } from './formatNumber'

describe('formatNumber', () => {
  it('formats zero correctly', () => {
    expect(formatNumber(0)).toBe('0')
  })

  it('formats negative zero correctly', () => {
    expect(formatNumber(-0)).toBe('0')
  })

  it('formats positive integers', () => {
    expect(formatNumber(42)).toBe('42')
  })

  it('formats negative integers', () => {
    expect(formatNumber(-42)).toBe('-42')
  })

  it('formats decimal numbers', () => {
    expect(formatNumber(12.5)).toBe('12.5')
  })

  it('handles floating-point precision', () => {
    expect(formatNumber(0.1 + 0.2)).toBe('0.3')
  })

  it('formats repeating decimals', () => {
    expect(formatNumber(1 / 3)).toBe(
      '0.333333333333',
    )
  })

  it('formats large numbers in scientific notation', () => {
    expect(formatNumber(1e30)).toBe('1e+30')
  })

  it('formats small numbers in scientific notation', () => {
    expect(formatNumber(1e-10)).toBe('1e-10')
  })

  it('handles positive infinity', () => {
    expect(formatNumber(Infinity)).toBe('Error')
  })

  it('handles negative infinity', () => {
    expect(formatNumber(-Infinity)).toBe('Error')
  })

  it('handles NaN', () => {
    expect(formatNumber(NaN)).toBe('Error')
  })
})
