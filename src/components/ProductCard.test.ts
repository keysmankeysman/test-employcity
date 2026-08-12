import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ProductCard from './ProductCard.vue'
import type { CatalogProduct } from '../types/store'

const product: CatalogProduct = {
  B: false,
  C: 10,
  CV: null,
  G: 1,
  P: 3,
  Pl: null,
  T: 1,
  key: '1-1',
  name: 'Алгоритмы',
  priceRub: 750,
}

describe('ProductCard', () => {
  it('рендерит название, остаток и цену', () => {
    const wrapper = mount(ProductCard, {
      props: { product },
    })

    expect(wrapper.text()).toContain('Алгоритмы')
    expect(wrapper.text()).toContain('(3)')
    expect(wrapper.text()).toContain('750')
  })

  it('эмитит buy при клике на «Купить»', async () => {
    const wrapper = mount(ProductCard, {
      props: { product },
    })

    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('buy')?.[0]).toEqual([product])
  })

  it('подсвечивает рост цены', () => {
    const wrapper = mount(ProductCard, {
      props: { product, priceChange: 'up' },
    })

    expect(wrapper.html()).toContain('bg-red-100')
  })
})
