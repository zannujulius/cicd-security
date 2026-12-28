import { describe, expect, it } from 'vitest'
import { dollarsToCents, formatMoney } from './format'

describe('format', () => {
  it('formats cents as USD', () => {
    expect(formatMoney(1999)).toBe('$19.99')
    expect(formatMoney(0)).toBe('$0.00')
  })

  it('converts dollars to cents without float errors', () => {
    expect(dollarsToCents('19.99')).toBe(1999)
    expect(dollarsToCents('0.1')).toBe(10)
  })
})
