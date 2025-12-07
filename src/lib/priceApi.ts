/**
 * Получение текущей цены SOL из различных источников
 */

import axios from 'axios'

/**
 * Получение текущей цены SOL в USDC
 * Используем CoinGecko API как резервный источник
 */
export async function getCurrentSOLPrice(): Promise<number> {
  try {
    // Попытка 1: CoinGecko API
    const response = await axios.get(
      'https://api.coingecko.com/api/v3/simple/price',
      {
        params: {
          ids: 'solana',
          vs_currencies: 'usd',
        },
        timeout: 10000,
      }
    )
    
    const price = response.data?.solana?.usd
    if (price) {
      console.log(`✅ Цена SOL из CoinGecko: $${price}`)
      return price
    }
  } catch (error: any) {
    console.warn('❌ CoinGecko API не сработал:', error.message)
  }
  
  // Резервное значение (примерная цена SOL)
  console.warn('⚠️ Используется резервная цена SOL: $150')
  return 150
}

/**
 * Получение текущей цены из пула (если доступно)
 * Можно использовать данные из poolData, если они есть
 */
export function getPriceFromPoolData(): number | null {
  // Это упрощенная оценка, реальная цена должна браться из sqrtPriceX64 пула
  // Для демонстрации используем примерное значение
  return null
}
