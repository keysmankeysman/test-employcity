<script setup lang="ts">
import { computed } from 'vue'
import type { CartItem } from '../types/store'
import { formatPrice } from '../utils/formatPrice'

const props = defineProps<{
  cart: CartItem[]
  totalCost: number
  convertUsdToRub: (usdPrice: number) => number
}>()

const emit = defineEmits<{
  removeFromCart: [key: string]
  setQuantity: [key: string, value: number]
}>()

const formattedTotal = computed(() =>
  formatPrice(props.totalCost, { minimumFractionDigits: 2 }),
)

function onQuantityInput(key: string, event: Event): void {
  const target = event.target as HTMLInputElement
  emit('setQuantity', key, target.valueAsNumber)
}
</script>

<template>
  <section
    class="overflow-hidden rounded-lg bg-white shadow-sm lg:sticky lg:top-4"
    aria-labelledby="cart-title"
  >
    <h2
      id="cart-title"
      class="m-0 border-b border-slate-100 px-3 py-3 text-lg font-semibold sm:px-4 sm:py-4"
    >
      Корзина
    </h2>

    <p
      v-if="!cart.length"
      class="m-0 px-3 py-6 text-slate-400 sm:px-4"
    >
      Корзина пуста
    </p>

    <ul
      v-else
      class="m-0 list-none p-0"
    >
      <li
        v-for="item in cart"
        :key="item.key"
        class="border-b border-slate-100 px-3 py-3 sm:px-4 sm:py-3.5"
      >
        <div class="mb-2.5 flex flex-col gap-1">
          <span
            class="inline-block w-fit rounded-full bg-sky-100 px-2 py-0.5 text-xs text-sky-700"
          >
            {{ item.groupName }}
          </span>
          <span class="text-sm leading-snug text-slate-800 sm:text-base">{{ item.name }}</span>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <label
            class="sr-only"
            :for="`qty-${item.key}`"
          >
            Количество: {{ item.name }}
          </label>
          <input
            :id="`qty-${item.key}`"
            :value="item.quantity"
            type="number"
            min="1"
            :max="item.stock"
            class="w-14 rounded border border-slate-300 px-1.5 py-1 text-sm"
            @change="onQuantityInput(item.key, $event)"
          >
          <span class="ml-auto font-semibold">
            ₽ {{ formatPrice(convertUsdToRub(item.priceUsd)) }}
          </span>
          <button
            type="button"
            class="bg-transparent text-lg leading-none hover:opacity-70"
            :aria-label="`Удалить ${item.name} из корзины`"
            title="Удалить"
            @click="emit('removeFromCart', item.key)"
          >
            <span aria-hidden="true">🗑</span>
          </button>
        </div>
      </li>
    </ul>

    <footer
      class="flex items-center justify-between gap-3 bg-slate-50 px-3 py-3 text-sm sm:px-4 sm:py-4 sm:text-base"
    >
      <span>Общая стоимость:</span>
      <strong>₽ {{ formattedTotal }}</strong>
    </footer>
  </section>
</template>
