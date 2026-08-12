import { ref, computed, type Ref, type ComputedRef } from 'vue'
import type { CartItem, CatalogProduct, GoodItem } from '../types/store'
import { productKey } from '../utils/productKey'
import { clampQuantity } from '../utils/clampQuantity'

export interface ShoppingCartApi {
  cart: Ref<CartItem[]>
  totalCost: ComputedRef<number>
  addToCart: (product: CatalogProduct) => void
  removeFromCart: (key: string) => void
  setQuantity: (key: string, value: number) => void
  syncWithCatalog: (goods: GoodItem[]) => void
}

interface ShoppingCartOptions {
  convertUsdToRub: (usdPrice: number) => number
  getGroupName: (groupId: number) => string
}

/** Корзина: добавление, удаление, итоговая сумма */
export function useShoppingCart(options: ShoppingCartOptions): ShoppingCartApi {
  const cart = ref<CartItem[]>([])

  const totalCost = computed(() =>
    cart.value.reduce(
      (sum, item) => sum + item.quantity * options.convertUsdToRub(item.priceUsd),
      0,
    ),
  )

  function addToCart(product: CatalogProduct): void {
    if (product.P < 1) return

    const key = productKey(product.G, product.T)
    const existing = cart.value.find((item) => item.key === key)

    if (existing) {
      existing.stock = product.P
      existing.priceUsd = product.C
      if (existing.quantity >= existing.stock) return
      existing.quantity += 1
      return
    }

    cart.value.push({
      key,
      groupId: product.G,
      productId: product.T,
      name: product.name,
      groupName: options.getGroupName(product.G),
      priceUsd: product.C,
      stock: product.P,
      quantity: 1,
    })
  }

  function removeFromCart(key: string): void {
    cart.value = cart.value.filter((item) => item.key !== key)
  }

  function setQuantity(key: string, value: number): void {
    const item = cart.value.find((entry) => entry.key === key)
    if (!item) return
    item.quantity = clampQuantity(value, item.stock)
  }

  /** После обновления каталога подтягиваем цену USD и остаток */
  function syncWithCatalog(goods: GoodItem[]): void {
    const byKey = Object.fromEntries(
      goods.map((item) => [productKey(item.G, item.T), item]),
    )

    cart.value = cart.value.flatMap((item) => {
      const good = byKey[item.key]
      if (!good || good.P < 1) return []

      return [
        {
          ...item,
          priceUsd: good.C,
          stock: good.P,
          quantity: clampQuantity(item.quantity, good.P),
        },
      ]
    })
  }

  return {
    cart,
    totalCost,
    addToCart,
    removeFromCart,
    setQuantity,
    syncWithCatalog,
  }
}
