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
  loadError: Ref<string | null>
  loadNames: () => Promise<void>
  loadGoods: (previousRubByKey?: Record<string, number>) => Promise<void>
  toggleGroup: (groupId: number) => void
  getGroupName: (groupId: number) => string
  getDisplayedRubPrices: () => Record<string, number>
}

interface ProductCatalogOptions {
  convertUsdToRub: (usdPrice: number) => number
  /** Подсветка по отображаемой цене в рублях */
  markPriceChange: (key: string, oldRub: number, newRub: number) => void
}

/** Каталог: загрузка JSON, группы, раскрытие секций */
export function useProductCatalog(options: ProductCatalogOptions): ProductCatalogApi {
  const names = ref<NamesMap>({})
  const goods = ref<GoodItem[]>([])
  const expandedGroups = reactive<Record<number, boolean>>({})
  const isLoading = ref(false)
  const loadError = ref<string | null>(null)

  function getProductName(groupId: number, productId: number): string {
    const group = names.value[String(groupId)]
    const product = group?.B?.[String(productId)]
    return product?.N ?? `Товар ${productId}`
  }

  function getGroupName(groupId: number): string {
    return names.value[String(groupId)]?.G ?? `Группа ${groupId}`
  }

  function getDisplayedRubPrices(): Record<string, number> {
    return Object.fromEntries(
      goods.value.map((item) => [productKey(item.G, item.T), options.convertUsdToRub(item.C)]),
    )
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
    try {
      const response = await fetch('/names.json')
      if (!response.ok) {
        throw new Error(`Не удалось загрузить названия (${response.status})`)
      }
      names.value = (await response.json()) as NamesMap
      loadError.value = null
    } catch (error) {
      loadError.value =
        error instanceof Error ? error.message : 'Ошибка загрузки названий товаров'
      throw error
    }
  }

  async function loadGoods(previousRubByKey?: Record<string, number>): Promise<void> {
    isLoading.value = true
    try {
      const response = await fetch(`/data.json?_=${Date.now()}`)
      if (!response.ok) {
        throw new Error(`Не удалось загрузить товары (${response.status})`)
      }

      const data = (await response.json()) as DataResponse
      if (!data.Success) {
        throw new Error(data.Error || 'Сервер вернул ошибку при загрузке товаров')
      }

      const incoming = data.Value?.Goods ?? []

      // Подсветка по отображаемой цене в ₽ (курс × C), а не только по USD
      if (previousRubByKey) {
        for (const item of incoming) {
          const key = productKey(item.G, item.T)
          const oldRub = previousRubByKey[key]
          if (oldRub === undefined) continue
          const newRub = options.convertUsdToRub(item.C)
          options.markPriceChange(key, oldRub, newRub)
        }
      }

      goods.value = incoming

      for (const category of categories.value) {
        if (expandedGroups[category.id] === undefined && category.products.length) {
          expandedGroups[category.id] = category.id === 1 || category.id === 10
        }
      }

      loadError.value = null
    } catch (error) {
      loadError.value =
        error instanceof Error ? error.message : 'Ошибка загрузки списка товаров'
    } finally {
      isLoading.value = false
    }
  }

  function toggleGroup(groupId: number): void {
    if (!categories.value.find((c) => c.id === groupId)?.products.length) return
    expandedGroups[groupId] = !expandedGroups[groupId]
  }

  return {
    names,
    goods,
    categories,
    expandedGroups,
    isLoading,
    loadError,
    loadNames,
    loadGoods,
    toggleGroup,
    getGroupName,
    getDisplayedRubPrices,
  }
}
