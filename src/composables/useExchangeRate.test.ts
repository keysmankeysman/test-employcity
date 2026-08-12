import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { useExchangeRate } from './useExchangeRate'

describe('useExchangeRate', () => {
  it('конвертирует USD в RUB по текущему курсу', () => {
    const { convertUsdToRub, exchangeRate } = useExchangeRate(50)
    expect(exchangeRate.value).toBe(50)
    expect(convertUsdToRub(2)).toBe(100)
  })

  it('меняет курс на случайное значение от 20 до 80', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0)
    const { exchangeRate, rollRandomRate } = useExchangeRate(75)
    const { oldRate, newRate } = rollRandomRate()

    expect(oldRate).toBe(75)
    expect(newRate).toBe(20)
    expect(exchangeRate.value).toBe(20)
  })
})

describe('useExchangeRate rollRandomRate bounds', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('достигает верхней границы 80', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.999)
    const { rollRandomRate } = useExchangeRate()
    expect(rollRandomRate().newRate).toBe(80)
  })
})
