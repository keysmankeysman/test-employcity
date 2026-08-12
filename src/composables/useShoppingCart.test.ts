import { describe, expect, it } from 'vitest'
import { useShoppingCart } from './useShoppingCart'
import type { CatalogProduct, GoodItem } from '../types/store'

function makeProduct(overrides: Partial<CatalogProduct> = {}): CatalogProduct {
  return {
    B: false,
    C: 10,
    CV: null,
    G: 1,
    P: 5,
    Pl: null,
    T: 1,
    key: '1-1',
    name: 'Тестовый товар',
    priceRub: 750,
    ...overrides,
  }
}

describe('useShoppingCart', () => {
  it('добавляет новый товар в корзину', () => {
    const { cart, addToCart } = useShoppingCart({
      convertUsdToRub: (usd) => usd * 75,
      getGroupName: () => 'Книги',
    })

    addToCart(makeProduct())

    expect(cart.value).toHaveLength(1)
    expect(cart.value[0]).toMatchObject({
      key: '1-1',
      name: 'Тестовый товар',
      groupName: 'Книги',
      priceUsd: 10,
      stock: 5,
      quantity: 1,
    })
  })

  it('увеличивает quantity при повторном добавлении', () => {
    const { cart, addToCart } = useShoppingCart({
      convertUsdToRub: (usd) => usd * 75,
      getGroupName: () => 'Книги',
    })

    addToCart(makeProduct())
    addToCart(makeProduct())

    expect(cart.value).toHaveLength(1)
    expect(cart.value[0].quantity).toBe(2)
  })

  it('не даёт превысить остаток на складе', () => {
    const { cart, addToCart } = useShoppingCart({
      convertUsdToRub: (usd) => usd * 75,
      getGroupName: () => 'Книги',
    })

    const product = makeProduct({ P: 2 })
    addToCart(product)
    addToCart(product)
    addToCart(product)

    expect(cart.value[0].quantity).toBe(2)
  })

  it('clamp quantity: NaN и отрицательные значения → 1', () => {
    const { cart, addToCart, setQuantity } = useShoppingCart({
      convertUsdToRub: (usd) => usd * 75,
      getGroupName: () => 'Книги',
    })

    addToCart(makeProduct())
    setQuantity('1-1', Number.NaN)
    expect(cart.value[0].quantity).toBe(1)

    setQuantity('1-1', -3)
    expect(cart.value[0].quantity).toBe(1)
  })

  it('clamp quantity: не больше stock', () => {
    const { cart, addToCart, setQuantity } = useShoppingCart({
      convertUsdToRub: (usd) => usd * 75,
      getGroupName: () => 'Книги',
    })

    addToCart(makeProduct({ P: 3 }))
    setQuantity('1-1', 99)
    expect(cart.value[0].quantity).toBe(3)
  })

  it('syncWithCatalog обновляет цену USD и остаток', () => {
    const { cart, addToCart, syncWithCatalog } = useShoppingCart({
      convertUsdToRub: (usd) => usd * 75,
      getGroupName: () => 'Книги',
    })

    addToCart(makeProduct({ C: 10, P: 5 }))
    cart.value[0].quantity = 4

    const updated: GoodItem[] = [
      { B: false, C: 12, CV: null, G: 1, P: 3, Pl: null, T: 1 },
    ]
    syncWithCatalog(updated)

    expect(cart.value[0].priceUsd).toBe(12)
    expect(cart.value[0].stock).toBe(3)
    expect(cart.value[0].quantity).toBe(3)
  })

  it('считает итоговую сумму с учётом курса и количества', () => {
    const { addToCart, totalCost } = useShoppingCart({
      convertUsdToRub: (usd) => usd * 50,
      getGroupName: () => 'Книги',
    })

    addToCart(makeProduct({ C: 2 }))
    addToCart(makeProduct({ C: 2 }))

    expect(totalCost.value).toBe(200)
  })

  it('удаляет товар по ключу', () => {
    const { cart, addToCart, removeFromCart } = useShoppingCart({
      convertUsdToRub: (usd) => usd * 75,
      getGroupName: () => 'Книги',
    })

    addToCart(makeProduct())
    removeFromCart('1-1')

    expect(cart.value).toHaveLength(0)
  })
})
