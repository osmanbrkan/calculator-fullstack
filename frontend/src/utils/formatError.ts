export function formatError(message: string): string {
    const normalized = message.toLowerCase()
  
    if (
      normalized.includes('division by zero') ||
      normalized.includes('divide by zero')
    ) {
      return 'Cannot divide by zero.'
    }
  
    if (
      normalized.includes('negative') &&
      (
        normalized.includes('square root') ||
        normalized.includes('sqrt')
      )
    ) {
      return 'Cannot calculate the square root of a negative number.'
    }
  
    if (
      normalized.includes('non-finite') ||
      normalized.includes('overflow') ||
      normalized.includes('undefined result')
    ) {
      return 'The result is too large or mathematically undefined.'
    }
  
    if (
      normalized.includes('timeout') ||
      normalized.includes('timed out')
    ) {
      return 'The request took too long. Please try again.'
    }
  
    if (
      normalized.includes('unable to connect') ||
      normalized.includes('failed to fetch') ||
      normalized.includes('network error')
    ) {
      return 'Unable to connect to the calculator service. Please try again.'
    }
  
    if (
      normalized.includes('invalid response') ||
      normalized.includes('invalid calculation result') ||
      normalized.includes('unexpected error') ||
      normalized.includes('request failed')
    ) {
      return 'Something went wrong. Please try again.'
    }
  
    return message.trim() ||
      'Something went wrong. Please try again.'
  }
  