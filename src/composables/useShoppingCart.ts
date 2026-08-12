import { ref, computed, type Ref, type ComputedRef } from 'vue'
import type { CartItem, CatalogProduct } from '../types/store'
import { productKey } from '../utils/productKey'

export interface ShoppingCartApi {
  cart: Ref<CartItem[]>
  totalCost: ComputedRef<number>
  addToCart: (product: CatalogProduct) => void
  removeFromCart: (key: string) => void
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
    const key = productKey(product.G, product.T)
    const existing = cart.value.find((item) => item.key === key)

    if (existing) {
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
      quantity: 1,
    })
  }

  function removeFromCart(key: string): void {
    cart.value = cart.value.filter((item) => item.key !== key)
  }

  return {
    cart,
    totalCost,
    addToCart,
    removeFromCart,
  }
}
