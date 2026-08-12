/** Нормализует количество: целое число от 1 до maxStock */
export function clampQuantity(value: number, maxStock: number): number {
  const stockLimit = Math.max(1, Math.floor(maxStock))
  if (!Number.isFinite(value)) return 1
  const normalized = Math.floor(value)
  if (normalized < 1) return 1
  return Math.min(normalized, stockLimit)
}
