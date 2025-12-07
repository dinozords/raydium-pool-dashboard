import type { PoolData } from '../types'

/**
 * Расчет Fees 24H на основе Volume 24H и tier fee
 * Fees = Volume * Fee Rate
 * 
 * Примечание: tierFee = 0.01 означает 0.01%
 */
export function calculateFees24h(volume24h: number, tierFee: number): number {
  if (!volume24h || volume24h <= 0) return 0
  // tierFee в процентах (0.01 = 0.01%)
  // Формула: Fees = Volume × (Fee Rate / 100)
  const fees = volume24h * (tierFee / 100)
  console.log(`💰 Расчет Fees 24H: ${volume24h.toFixed(2)} × ${tierFee}% = ${fees.toFixed(2)}`)
  return fees
}

/**
 * Расчет APR 24H на основе Fees 24H и TVL
 * APR = (Fees 24H / TVL) * 365 * 100
 */
export function calculateAPR24h(fees24h: number, tvl: number): number {
  if (!fees24h || !tvl || tvl <= 0) return 0
  const apr = (fees24h / tvl) * 365 * 100
  console.log(`📈 Расчет APR 24H: (${fees24h.toFixed(2)} / ${tvl.toFixed(2)}) × 365 × 100 = ${apr.toFixed(2)}%`)
  return apr
}

/**
 * Расчет всех метрик пула
 * Если fees24h и apr24h уже есть (из UI), используем их
 * Иначе рассчитываем математически
 */
export function calculatePoolMetrics(poolData: PoolData): PoolData {
  // Если fees24h и apr24h уже есть (из реальных данных UI), используем их
  if (poolData.fees24h && poolData.apr24h) {
    console.log('✅ Используем Fees 24H и APR 24H из реальных данных UI')
    return poolData
  }
  
  // Иначе рассчитываем математически
  const fees24h = calculateFees24h(poolData.volume24h || 0, poolData.tierFee)
  const apr24h = calculateAPR24h(fees24h, poolData.tvl || 0)

  return {
    ...poolData,
    fees24h,
    apr24h,
  }
}

/**
 * Форматирование больших чисел
 */
export function formatCurrency(value: number): string {
  if (value >= 1e9) {
    return `$${(value / 1e9).toFixed(2)}B`
  }
  if (value >= 1e6) {
    return `$${(value / 1e6).toFixed(2)}M`
  }
  if (value >= 1e3) {
    return `$${(value / 1e3).toFixed(2)}K`
  }
  return `$${value.toFixed(2)}`
}

/**
 * Форматирование процентов
 */
export function formatPercent(value: number): string {
  return `${value.toFixed(2)}%`
}
