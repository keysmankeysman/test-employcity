import { ref, computed, reactive, type Ref, type ComputedRef } from 'vue'
import type {
  CatalogProduct,
  Category,
  DataResponse,
  GoodItem,
  NamesMap,
} from '../types/store'
import { productKey } from '../utils/productKey'

export interface ProductCatalogApi {
  names: Ref<NamesMap>
  goods: Ref<GoodItem[]>
  categories: ComputedRef<Category[]>
  expandedGroups: Record<number, boolean>
  isLoading: Ref<boolean>
  loadNames: () => Promise<void>
  loadGoods: () => Promise<void>
  toggleGroup: (groupId: number) => void
  getGroupName: (groupId: number) => string
  getProductKeys: () => string[]
}

interface ProductCatalogOptions {
  convertUsdToRub: (usdPrice: number) => number
  markPriceChange: (key: string, oldUsd: number, newUsd: number) => void
}

/** Каталог: загрузка JSON, группы, раскрытие секций */
export function useProductCatalog(options: ProductCatalogOptions): ProductCatalogApi {
  const names = ref<NamesMap>({})
  const goods = ref<GoodItem[]>([])
  const expandedGroups = reactive<Record<number, boolean>>({})
  const isLoading = ref(false)

  function getProductName(groupId: number, productId: number): string {
    const group = names.value[String(groupId)]
    const product = group?.B?.[String(productId)]
    return product?.N ?? `Товар ${productId}`
  }

  function getGroupName(groupId: number): string {
    return names.value[String(groupId)]?.G ?? `Группа ${groupId}`
  }

  const categories = computed<Category[]>(() => {
    const goodsByGroup: Record<number, GoodItem[]> = {}
    for (const item of goods.value) {
      if (!goodsByGroup[item.G]) goodsByGroup[item.G] = []
      goodsByGroup[item.G].push(item)
    }

    return Object.entries(names.value)
      .map(([id, group]) => ({
        id: Number(id),
        name: group.G,
        products: (goodsByGroup[Number(id)] ?? []).map(
          (item): CatalogProduct => ({
            ...item,
            key: productKey(item.G, item.T),
            name: getProductName(item.G, item.T),
            priceRub: options.convertUsdToRub(item.C),
          }),
        ),
      }))
      .sort((a, b) => a.id - b.id)
  })

  async function loadNames(): Promise<void> {
    if (Object.keys(names.value).length) return
    const response = await fetch('/names.json')
    names.value = (await response.json()) as NamesMap
  }

  async function loadGoods(): Promise<void> {
    isLoading.value = true
    try {
      const response = await fetch(`/data.json?_=${Date.now()}`)
      const data = (await response.json()) as DataResponse
      const incoming = data.Value?.Goods ?? []

      const previousPrices = Object.fromEntries(
        goods.value.map((item) => [productKey(item.G, item.T), item.C]),
      )

      for (const item of incoming) {
        const key = productKey(item.G, item.T)
        if (previousPrices[key] !== undefined) {
          options.markPriceChange(key, previousPrices[key], item.C)
        }
      }

      goods.value = incoming

      for (const category of categories.value) {
        if (expandedGroups[category.id] === undefined && category.products.length) {
          expandedGroups[category.id] = category.id === 1 || category.id === 10
        }
      }
    } finally {
      isLoading.value = false
    }
  }

  function toggleGroup(groupId: number): void {
    if (!categories.value.find((c) => c.id === groupId)?.products.length) return
    expandedGroups[groupId] = !expandedGroups[groupId]
  }

  function getProductKeys(): string[] {
    return goods.value.map((item) => productKey(item.G, item.T))
  }

  return {
    names,
    goods,
    categories,
    expandedGroups,
    isLoading,
    loadNames,
    loadGoods,
    toggleGroup,
    getGroupName,
    getProductKeys,
  }
}
