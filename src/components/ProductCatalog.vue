<script setup lang="ts">
import type { Category, CatalogProduct, PriceChangeDirection } from '../types/store'
import ProductCard from './ProductCard.vue'

defineProps<{
  categories: Category[]
  expandedGroups: Record<number, boolean>
  priceChanges: Record<string, PriceChangeDirection>
}>()

const emit = defineEmits<{
  toggleGroup: [groupId: number]
  addToCart: [product: CatalogProduct]
}>()
</script>

<template>
  <section
    class="overflow-hidden rounded-lg bg-white shadow-sm"
    aria-label="Каталог товаров"
  >
    <div
      v-for="category in categories"
      :key="category.id"
      :class="{ 'opacity-60': !category.products.length }"
    >
      <button
        type="button"
        class="flex w-full items-center gap-2 border-b border-slate-100 bg-slate-50 px-3 py-3 text-left text-sm font-semibold sm:px-4 sm:text-base"
        :class="
          category.products.length
            ? 'cursor-pointer text-slate-800 hover:bg-slate-100'
            : 'cursor-not-allowed text-slate-400'
        "
        :disabled="!category.products.length"
        :aria-expanded="!!expandedGroups[category.id]"
        :aria-controls="`category-products-${category.id}`"
        @click="emit('toggleGroup', category.id)"
      >
        <span
          class="inline-block text-[10px] transition-transform duration-200"
          :class="{ 'rotate-90': expandedGroups[category.id] }"
          aria-hidden="true"
        >
          ▶
        </span>
        {{ category.name }}
      </button>

      <ul
        v-if="expandedGroups[category.id]"
        :id="`category-products-${category.id}`"
        class="m-0 list-none p-0"
      >
        <ProductCard
          v-for="product in category.products"
          :key="product.key"
          :product="product"
          :price-change="priceChanges[product.key]"
          @buy="emit('addToCart', $event)"
        />
      </ul>
    </div>
  </section>
</template>
