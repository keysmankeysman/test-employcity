/** Товар из data.json (узел Goods) */
export interface GoodItem {
  B: boolean
  C: number
  CV: number | null
  G: number
  P: number
  Pl: unknown
  T: number
}

export interface DataResponse {
  Error: string
  Id: number
  Success: boolean
  Value: {
    Goods: GoodItem[]
  }
}

export interface ProductName {
  N: string
  T: number | string
}

export interface GroupName {
  G: string
  C?: number
  B: Record<string, ProductName>
}

export type NamesMap = Record<string, GroupName>

export type PriceChangeDirection = 'up' | 'down'

export interface CatalogProduct extends GoodItem {
  key: string
  name: string
  priceRub: number
}

export interface Category {
  id: number
  name: string
  products: CatalogProduct[]
}

export interface CartItem {
  key: string
  groupId: number
  productId: number
  name: string
  groupName: string
  priceUsd: number
  /** Доступный остаток (P) — лимит для quantity */
  stock: number
  quantity: number
}
