/**
 * Tick Spacing для CLMM пулов Raydium
 * Tick spacing определяет минимальный интервал между инициализированными тиками
 * и зависит от fee tier пула
 */

/**
 * Получение tick spacing для fee tier
 * Основано на конфигурации Raydium CLMM
 */
export function getTickSpacingForFeeTier(tierFee: number): number {
  // Tick spacing зависит от fee tier
  // Чем меньше fee, тем меньше tick spacing (более точные уровни цены)
  
  if (tierFee <= 0.01) {
    return 1 // 0.01% = tick spacing 1
  } else if (tierFee <= 0.05) {
    return 10 // 0.05% = tick spacing 10
  } else if (tierFee <= 0.1) {
    return 20 // 0.1% = tick spacing 20
  } else if (tierFee <= 0.3) {
    return 60 // 0.30% = tick spacing 60
  } else if (tierFee <= 1.0) {
    return 200 // 1.00% = tick spacing 200
  } else {
    return 200 // По умолчанию для больших fee
  }
}

/**
 * Конвертация цены в tick index
 * tick = log(price) / log(1.0001)
 */
export function priceToTick(price: number): number {
  return Math.floor(Math.log(price) / Math.log(1.0001))
}

/**
 * Конвертация tick index в цену
 * price = 1.0001^tick
 */
export function tickToPrice(tick: number): number {
  return Math.pow(1.0001, tick)
}

/**
 * Округление tick до ближайшего валидного tick с учетом tick spacing
 * Валидный tick должен удовлетворять: tick % tickSpacing == 0
 */
export function roundTickToSpacing(tick: number, tickSpacing: number): number {
  return Math.floor(tick / tickSpacing) * tickSpacing
}

/**
 * Округление цены до ближайшего валидного уровня с учетом tick spacing
 */
export function roundPriceToTickSpacing(price: number, tickSpacing: number): number {
  const tick = priceToTick(price)
  const roundedTick = roundTickToSpacing(tick, tickSpacing)
  return tickToPrice(roundedTick)
}

/**
 * Получение минимального шага цены для fee tier
 * Это минимальная разница в цене, которая может быть использована для ребалансировки
 */
export function getMinPriceStep(tierFee: number, currentPrice: number): number {
  const tickSpacing = getTickSpacingForFeeTier(tierFee)
  const currentTick = priceToTick(currentPrice)
  const nextTick = currentTick + tickSpacing
  const nextPrice = tickToPrice(nextTick)
  return nextPrice - currentPrice
}

/**
 * Получение информации о tick spacing для отображения
 */
export function getTickSpacingInfo(tierFee: number): {
  tickSpacing: number
  minPriceStep: number
  minPriceStepPercent: number
} {
  const tickSpacing = getTickSpacingForFeeTier(tierFee)
  // Примерная минимальная разница в цене при цене $150
  const examplePrice = 150
  const minPriceStep = getMinPriceStep(tierFee, examplePrice)
  const minPriceStepPercent = (minPriceStep / examplePrice) * 100
  
  return {
    tickSpacing,
    minPriceStep,
    minPriceStepPercent,
  }
}
