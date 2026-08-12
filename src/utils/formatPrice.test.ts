import { describe, expect, it } from 'vitest'
import { formatPrice } from './formatPrice'

describe('formatPrice', () => {
  it('форматирует целое число без дробной части', () => {
    expect(formatPrice(100)).toBe('100')
  })

  it('форматирует дробное число с двумя знаками', () => {
    expect(formatPrice(12.5)).toBe('12,50')
  })

  it('округляет до двух знаков после запятой', () => {
    expect(formatPrice(1.239)).toBe('1,24')
  })

  it('поддерживает принудительные два знака для целых (итог корзины)', () => {
    expect(formatPrice(100, { minimumFractionDigits: 2 })).toBe('100,00')
  })

  it('группирует разряды по русской локали', () => {
    expect(formatPrice(12345)).toBe('12\u00a0345')
  })
})
