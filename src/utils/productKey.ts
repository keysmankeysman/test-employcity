/** Стабильный ключ товара: группа + id */
export function productKey(groupId: number, productId: number): string {
  return `${groupId}-${productId}`
}
