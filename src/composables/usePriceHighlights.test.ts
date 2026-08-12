import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { usePriceHighlights } from './usePriceHighlights'

describe('usePriceHighlights', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('помечает рост цены в рублях как up', () => {
    const { priceChanges, markPriceChange } = usePriceHighlights()
    markPriceChange('1-1', 500, 720)
    expect(priceChanges['1-1']).toBe('up')
  })

  it('помечает снижение цены в рублях как down', () => {
    const { priceChanges, markPriceChange } = usePriceHighlights()
    markPriceChange('1-1', 720, 500)
    expect(priceChanges['1-1']).toBe('down')
  })

  it('не меняет подсветку при одинаковой цене', () => {
    const { priceChanges, markPriceChange } = usePriceHighlights()
    markPriceChange('1-1', 500, 500)
    expect(priceChanges['1-1']).toBeUndefined()
  })

  it('снимает подсветку через 3 секунды', () => {
    const { priceChanges, markPriceChange } = usePriceHighlights()
    markPriceChange('1-1', 500, 800)
    expect(priceChanges['1-1']).toBe('up')

    vi.advanceTimersByTime(3000)
    expect(priceChanges['1-1']).toBeUndefined()
  })

  it('красит рост даже если USD упал, а ₽ выросли (курс)', () => {
    // было: 10$ × 50 = 500₽, стало: 9$ × 80 = 720₽
    const { priceChanges, markPriceChange } = usePriceHighlights()
    markPriceChange('1-1', 500, 720)
    expect(priceChanges['1-1']).toBe('up')
  })
})
