<script setup lang="ts">
import ProductCatalog from './components/ProductCatalog.vue'
import ShoppingCart from './components/ShoppingCart.vue'
import { useShop } from './composables/useShop'

const {
  exchangeRate,
  cart,
  priceChanges,
  expandedGroups,
  categories,
  totalCost,
  countdownLabel,
  isLoading,
  convertUsdToRub,
  toggleGroup,
  addToCart,
  removeFromCart,
  refreshNow,
} = useShop()
</script>

<template>
  <div class="mx-auto max-w-6xl px-3 py-4 sm:px-5 sm:py-6">
    <header
      class="mb-4 flex flex-col gap-3 rounded-lg bg-white p-3 shadow-sm sm:mb-5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-4"
    >
      <label class="flex items-center gap-2 text-sm font-semibold sm:text-base">
        <span>Курс:</span>
        <!-- two-way binding: курс влияет на все цены в каталоге и корзине -->
        <input
          v-model.number="exchangeRate"
          type="number"
          min="1"
          class="w-[4.5rem] rounded border border-slate-300 px-2 py-1.5 text-sm"
        />
        <span class="text-slate-500">₽</span>
      </label>

      <div class="flex items-center gap-3 text-sm text-slate-600 sm:text-base">
        <span>Обновление через: {{ countdownLabel }}</span>
        <button
          type="button"
          class="flex h-8 w-8 items-center justify-center rounded-full bg-sky-600 text-lg leading-none text-white hover:bg-sky-700 disabled:cursor-wait disabled:opacity-60"
          :disabled="isLoading"
          title="Обновить сейчас"
          @click="refreshNow"
        >
          ↻
        </button>
      </div>
    </header>

    <main class="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-5">
      <ProductCatalog
        :categories="categories"
        :expanded-groups="expandedGroups"
        :price-changes="priceChanges"
        @toggle-group="toggleGroup"
        @add-to-cart="addToCart"
      />

      <ShoppingCart
        :cart="cart"
        :total-cost="totalCost"
        :convert-usd-to-rub="convertUsdToRub"
        @remove-from-cart="removeFromCart"
      />
    </main>
  </div>
</template>
