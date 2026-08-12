import { reactive } from 'vue'
import type { PriceChangeDirection } from '../types/store'

const HIGHLIGHT_DURATION_MS = 3_000

/** Подсветка изменения цены (красный ↑ / зелёный ↓) */
export function usePriceHighlights() {
  const priceChanges = reactive<Record<string, PriceChangeDirection>>({})

  function clearLater(key: string): void {
    setTimeout(() => {
      delete priceChanges[key]
    }, HIGHLIGHT_DURATION_MS)
  }

  function markPriceChange(key: string, oldUsd: number, newUsd: number): void {
    if (oldUsd === newUsd) return
    priceChanges[key] = newUsd > oldUsd ? 'up' : 'down'
    clearLater(key)
  }

  function highlightAllKeys(keys: string[], direction: PriceChangeDirection): void {
    for (const key of keys) {
      priceChanges[key] = direction
      clearLater(key)
    }
  }

  function highlightByRateChange(
    keys: string[],
    oldRate: number,
    newRate: number,
  ): void {
    if (oldRate === newRate) return
    const direction: PriceChangeDirection = newRate > oldRate ? 'up' : 'down'
    highlightAllKeys(keys, direction)
  }

  return {
    priceChanges,
    markPriceChange,
    highlightByRateChange,
  }
}
