import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { usePriceHighlights } from './usePriceHighlights'

describe('usePriceHighlights', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('помечает рост цены как up', () => {
    const { priceChanges, markPriceChange } = usePriceHighlights()
    markPriceChange('1-1', 10, 12)
    expect(priceChanges['1-1']).toBe('up')
  })

  it('помечает снижение цены как down', () => {
    const { priceChanges, markPriceChange } = usePriceHighlights()
    markPriceChange('1-1', 12, 10)
    expect(priceChanges['1-1']).toBe('down')
  })

  it('не меняет подсветку при одинаковой цене', () => {
    const { priceChanges, markPriceChange } = usePriceHighlights()
    markPriceChange('1-1', 10, 10)
    expect(priceChanges['1-1']).toBeUndefined()
  })

  it('снимает подсветку через 3 секунды', () => {
    const { priceChanges, markPriceChange } = usePriceHighlights()
    markPriceChange('1-1', 10, 15)
    expect(priceChanges['1-1']).toBe('up')

    vi.advanceTimersByTime(3000)
    expect(priceChanges['1-1']).toBeUndefined()
  })

  it('подсвечивает все ключи при изменении курса', () => {
    const { priceChanges, highlightByRateChange } = usePriceHighlights()
    highlightByRateChange(['1-1', '2-3'], 50, 70)

    expect(priceChanges['1-1']).toBe('up')
    expect(priceChanges['2-3']).toBe('up')
  })
})
