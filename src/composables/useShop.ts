import { useExchangeRate } from './useExchangeRate'
import { usePriceHighlights } from './usePriceHighlights'
import { useProductCatalog } from './useProductCatalog'
import { useShoppingCart } from './useShoppingCart'
import { useAutoRefresh } from './useAutoRefresh'

/**
 * Корневой composable витрины: связывает курс, каталог, корзину и автообновление.
 * Отдельные домены живут в своих файлах с говорящими именами.
 */
export function useShop() {
  const { exchangeRate, convertUsdToRub, rollRandomRate } = useExchangeRate()
  const { priceChanges, markPriceChange, highlightByRateChange } = usePriceHighlights()

  const catalog = useProductCatalog({
    convertUsdToRub,
    markPriceChange,
  })

  const shoppingCart = useShoppingCart({
    convertUsdToRub,
    getGroupName: catalog.getGroupName,
  })

  async function refreshCatalogAndRate(): Promise<void> {
    const { oldRate, newRate } = rollRandomRate()
    highlightByRateChange(catalog.getProductKeys(), oldRate, newRate)
    await catalog.loadGoods()
  }

  const { countdownLabel, isLoading, refreshNow } = useAutoRefresh({
    onInit: async () => {
      await catalog.loadNames()
      await catalog.loadGoods()
    },
    onRefresh: refreshCatalogAndRate,
    isLoading: catalog.isLoading,
  })

  return {
    exchangeRate,
    convertUsdToRub,
    priceChanges,
    categories: catalog.categories,
    expandedGroups: catalog.expandedGroups,
    toggleGroup: catalog.toggleGroup,
    cart: shoppingCart.cart,
    totalCost: shoppingCart.totalCost,
    addToCart: shoppingCart.addToCart,
    removeFromCart: shoppingCart.removeFromCart,
    countdownLabel,
    isLoading,
    refreshNow,
  }
}
