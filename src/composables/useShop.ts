import { useExchangeRate } from './useExchangeRate'
import { usePriceHighlights } from './usePriceHighlights'
import { useProductCatalog } from './useProductCatalog'
import { useShoppingCart } from './useShoppingCart'
import { useAutoRefresh } from './useAutoRefresh'

/**
 * Корневой composable витрины: связывает курс, каталог, корзину и автообновление.
 */
export function useShop() {
  const { exchangeRate, convertUsdToRub, rollRandomRate } = useExchangeRate()
  const { priceChanges, markPriceChange } = usePriceHighlights()

  const catalog = useProductCatalog({
    convertUsdToRub,
    markPriceChange,
  })

  const shoppingCart = useShoppingCart({
    convertUsdToRub,
    getGroupName: catalog.getGroupName,
  })

  async function refreshCatalogAndRate(): Promise<void> {
    // Снимок отображаемых ₽ до смены курса и перезагрузки JSON
    const previousRubByKey = catalog.getDisplayedRubPrices()
    rollRandomRate()
    await catalog.loadGoods(previousRubByKey)
    shoppingCart.syncWithCatalog(catalog.goods.value)
  }

  const { countdownLabel, isLoading, refreshNow } = useAutoRefresh({
    onInit: async () => {
      try {
        await catalog.loadNames()
        await catalog.loadGoods()
      } catch {
        // сообщение уже в catalog.loadError
      }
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
    loadError: catalog.loadError,
    cart: shoppingCart.cart,
    totalCost: shoppingCart.totalCost,
    addToCart: shoppingCart.addToCart,
    removeFromCart: shoppingCart.removeFromCart,
    setQuantity: shoppingCart.setQuantity,
    countdownLabel,
    isLoading,
    refreshNow,
  }
}
