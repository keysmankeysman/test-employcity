<script setup lang="ts">
import type { CatalogProduct, PriceChangeDirection } from '../types/store'
import { formatPrice } from '../utils/formatPrice'

defineProps<{
  product: CatalogProduct
  priceChange?: PriceChangeDirection
}>()

const emit = defineEmits<{
  buy: [product: CatalogProduct]
}>()
</script>

<template>
  <li
    class="flex flex-col gap-3 border-b border-slate-100 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-4"
  >
    <div class="min-w-0 flex-1">
      <span class="block text-sm leading-snug text-slate-800 sm:text-base">
        {{ product.name }}
        <span class="ml-1 text-slate-400">({{ product.P }})</span>
      </span>
    </div>

    <div class="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
      <span
        class="min-w-[5.5rem] rounded px-1.5 py-1 text-right text-sm font-semibold transition-colors duration-300 sm:text-base"
        :class="{
          'bg-red-100 text-red-700': priceChange === 'up',
          'bg-green-100 text-green-700': priceChange === 'down',
        }"
        :aria-label="
          priceChange === 'up'
            ? `Цена выросла: ${formatPrice(product.priceRub)} рублей`
            : priceChange === 'down'
              ? `Цена снизилась: ${formatPrice(product.priceRub)} рублей`
              : `Цена: ${formatPrice(product.priceRub)} рублей`
        "
      >
        ₽ {{ formatPrice(product.priceRub) }}
      </span>
      <button
        type="button"
        class="rounded bg-sky-600 px-3.5 py-1.5 text-sm text-white hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50"
        :disabled="product.P < 1"
        :aria-label="`Купить ${product.name}`"
        @click="emit('buy', product)"
      >
        Купить
      </button>
    </div>
  </li>
</template>
