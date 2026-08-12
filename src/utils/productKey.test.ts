import { describe, expect, it } from 'vitest'
import { productKey } from './productKey'

describe('productKey', () => {
  it('собирает ключ из id группы и товара', () => {
    expect(productKey(1, 2)).toBe('1-2')
  })

  it('различает разные пары id', () => {
    expect(productKey(10, 1)).not.toBe(productKey(1, 10))
  })
})
