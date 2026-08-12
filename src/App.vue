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
  loadError,
  convertUsdToRub,
  toggleGroup,
  addToCart,
  removeFromCart,
  setQuantity,
  refreshNow,
} = useShop()
</script>

<template>
  <div class="mx-auto max-w-6xl px-3 py-4 sm:px-5 sm:py-6">
    <header
      class="mb-4 flex flex-col gap-3 rounded-lg bg-white p-3 shadow-sm sm:mb-5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-4"
    >
      <label class="flex items-center gap-2 text-sm font-semibold sm:text-base">
        <span id="exchange-rate-label">Курс:</span>
        <input
          v-model.number="exchangeRate"
          type="number"
          min="1"
          aria-labelledby="exchange-rate-label"
          class="w-[4.5rem] rounded border border-slate-300 px-2 py-1.5 text-sm"
        >
        <span
          class="text-slate-500"
          aria-hidden="true"
        >
          ₽
        </span>
      </label>

      <div class="flex items-center gap-3 text-sm text-slate-600 sm:text-base">
        <span aria-live="polite">Обновление через: {{ countdownLabel }}</span>
        <button
          type="button"
          class="flex h-8 w-8 items-center justify-center rounded-full bg-sky-600 text-lg leading-none text-white hover:bg-sky-700 disabled:cursor-wait disabled:opacity-60"
          :disabled="isLoading"
          aria-label="Обновить каталог сейчас"
          title="Обновить сейчас"
          @click="refreshNow"
        >
          <span aria-hidden="true">
            ↻
          </span>
        </button>
      </div>
    </header>

    <div
      v-if="loadError"
      role="alert"
      class="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 sm:px-4"
    >
      {{ loadError }}
    </div>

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
        @set-quantity="setQuantity"
      />
    </main>
  </div>
</template>
