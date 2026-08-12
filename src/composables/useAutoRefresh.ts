import { ref, computed, onMounted, onUnmounted, type Ref, type ComputedRef } from 'vue'

const REFRESH_INTERVAL_MS = 15_000
const COUNTDOWN_TICK_MS = 100

export interface AutoRefreshApi {
  countdownLabel: ComputedRef<string>
  isLoading: Ref<boolean>
  refreshNow: () => Promise<void>
}

interface AutoRefreshOptions {
  /** Полный цикл обновления (курс + товары) */
  onRefresh: () => Promise<void>
  /** Начальная загрузка до старта таймеров */
  onInit: () => Promise<void>
  isLoading: Ref<boolean>
}

/** Таймер автообновления раз в 15 с и обратный отсчёт */
export function useAutoRefresh(options: AutoRefreshOptions): AutoRefreshApi {
  const countdownSec = ref(15)
  const countdownMs = ref(0)

  const countdownLabel = computed(() => {
    const ms = String(Math.floor(countdownMs.value / 10)).padStart(3, '0')
    return `${countdownSec.value}:${ms}`
  })

  function resetCountdown(): void {
    countdownSec.value = 15
    countdownMs.value = 0
  }

  async function refreshNow(): Promise<void> {
    await options.onRefresh()
    resetCountdown()
  }

  let refreshTimer: ReturnType<typeof setInterval> | undefined
  let countdownTimer: ReturnType<typeof setInterval> | undefined

  onMounted(async () => {
    await options.onInit()
    resetCountdown()

    refreshTimer = setInterval(() => {
      void refreshNow()
    }, REFRESH_INTERVAL_MS)

    countdownTimer = setInterval(() => {
      if (countdownMs.value > 0) {
        countdownMs.value -= COUNTDOWN_TICK_MS
        return
      }
      if (countdownSec.value > 0) {
        countdownSec.value -= 1
        countdownMs.value = 900
      }
    }, COUNTDOWN_TICK_MS)
  })

  onUnmounted(() => {
    if (refreshTimer !== undefined) clearInterval(refreshTimer)
    if (countdownTimer !== undefined) clearInterval(countdownTimer)
  })

  return {
    countdownLabel,
    isLoading: options.isLoading,
    refreshNow,
  }
}
