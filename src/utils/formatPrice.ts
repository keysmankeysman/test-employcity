/**
 * Форматирует число как цену в русской локали.
 * Дробные значения всегда с 2 знаками; целые — без дробной части,
 * если не задан minimumFractionDigits.
 */
export function formatPrice(
  value: number,
  options?: { minimumFractionDigits?: number },
): string {
  const hasFraction = value % 1 !== 0
  const minimumFractionDigits =
    options?.minimumFractionDigits ?? (hasFraction ? 2 : 0)

  return new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits,
    maximumFractionDigits: 2,
  }).format(value)
}
