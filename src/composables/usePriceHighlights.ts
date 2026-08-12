import { reactive } from 'vue'
import type { PriceChangeDirection } from '../types/store'

const HIGHLIGHT_DURATION_MS = 3_000

/** Подсветка изменения отображаемой цены (красный ↑ / зелёный ↓) */
export function usePriceHighlights() {
  const priceChanges = reactive<Record<string, PriceChangeDirection>>({})

  function clearLater(key: string): void {
    setTimeout(() => {
      delete priceChanges[key]
    }, HIGHLIGHT_DURATION_MS)
  }

  /** Сравнивает предыдущую и новую цену в рублях */
  function markPriceChange(key: string, oldRub: number, newRub: number): void {
    if (oldRub === newRub) return
    priceChanges[key] = newRub > oldRub ? 'up' : 'down'
    clearLater(key)
  }

  return {
    priceChanges,
    markPriceChange,
  }
}
