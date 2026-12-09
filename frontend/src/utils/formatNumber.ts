const DISPLAY_PRECISION = 12

/**
 * Formats a number for display while preserving
 * the original calculation result separately.
 */
export function formatNumber(value: number): string {
  if (!Number.isFinite(value)) {
    return 'Error'
  }

  if (value === 0) {
    return '0'
  }

  return Number(
    value.toPrecision(DISPLAY_PRECISION),
  ).toString()
}