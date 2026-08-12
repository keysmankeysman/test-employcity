import { ref, type Ref } from 'vue'

const MIN_RATE = 20
const MAX_RATE = 80

export interface ExchangeRateApi {
  exchangeRate: Ref<number>
  convertUsdToRub: (usdPrice: number) => number
  /** Случайный курс 20–80; возвращает пару старый/новый для подсветки */
  rollRandomRate: () => { oldRate: number; newRate: number }
}

/** Курс USD→RUB и конвертация цен */
export function useExchangeRate(initialRate = 75): ExchangeRateApi {
  const exchangeRate = ref(initialRate)

  function convertUsdToRub(usdPrice: number): number {
    return usdPrice * exchangeRate.value
  }

  function rollRandomRate(): { oldRate: number; newRate: number } {
    const oldRate = exchangeRate.value
    const newRate = Math.floor(Math.random() * (MAX_RATE - MIN_RATE + 1)) + MIN_RATE
    exchangeRate.value = newRate
    return { oldRate, newRate }
  }

  return {
    exchangeRate,
    convertUsdToRub,
    rollRandomRate,
  }
}
