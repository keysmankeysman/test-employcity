import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import { mount, flushPromises } from '@vue/test-utils'
import { useAutoRefresh } from './useAutoRefresh'
import { ref } from 'vue'

describe('useAutoRefresh', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('после refreshNow перезапускает интервал с нуля', async () => {
    const onRefresh = vi.fn().mockResolvedValue(undefined)
    const onInit = vi.fn().mockResolvedValue(undefined)
    const isLoading = ref(false)

    const Host = defineComponent({
      setup() {
        const api = useAutoRefresh({ onRefresh, onInit, isLoading })
        return () => h('button', { onClick: () => void api.refreshNow() }, 'refresh')
      },
    })

    const wrapper = mount(Host)
    await flushPromises()
    onRefresh.mockClear()

    await vi.advanceTimersByTimeAsync(10_000)

    await wrapper.get('button').trigger('click')
    await flushPromises()
    onRefresh.mockClear()

    await vi.advanceTimersByTimeAsync(5_000)
    expect(onRefresh).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(10_000)
    await flushPromises()
    expect(onRefresh).toHaveBeenCalledTimes(1)

    wrapper.unmount()
    await nextTick()
  })
})
