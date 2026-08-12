import { describe, expect, it } from 'vitest'
import { clampQuantity } from './clampQuantity'

describe('clampQuantity', () => {
  it('возвращает 1 для NaN и отрицательных', () => {
    expect(clampQuantity(Number.NaN, 5)).toBe(1)
    expect(clampQuantity(-2, 5)).toBe(1)
    expect(clampQuantity(0, 5)).toBe(1)
  })

  it('не превышает остаток', () => {
    expect(clampQuantity(10, 3)).toBe(3)
  })

  it('округляет вниз дробные значения', () => {
    expect(clampQuantity(2.9, 5)).toBe(2)
  })
})
