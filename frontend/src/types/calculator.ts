export type BinaryOperation =
  | 'add'
  | 'subtract'
  | 'multiply'
  | 'divide'
  | 'power'

export type UnaryOperation =
  | 'sqrt'
  | 'percentage'

export type Operation = BinaryOperation | UnaryOperation

export type CalculateRequest =
  | {
      operation: BinaryOperation
      a: number
      b: number
    }
  | {
      operation: UnaryOperation
      a: number
      b?: never
    }

export interface CalculateResponse {
  result: number
}

export interface ErrorResponse {
  error: string
}

export interface HealthResponse {
  status: string
}

export const OPERATION_SYMBOLS: Record<Operation, string> = {
  add: '+',
  subtract: '−',
  multiply: '×',
  divide: '÷',
  power: '^',
  sqrt: '√',
  percentage: '%',
}

export interface HistoryEntry {
  id: string
  expression: string
  result: number
  createdAt: string
}
