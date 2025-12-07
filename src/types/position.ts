/**
 * Типы для моделирования пользовательской позиции в CLMM пуле
 */

export interface UserPosition {
  amountA: number // Количество токена A (SOL)
  amountB: number // Количество токена B (USDC)
  currentPrice: number // Текущая цена (USDC per SOL)
  priceLower: number // Нижняя граница цены
  priceUpper: number // Верхняя граница цены
  liquidity: number // Значение liquidity (L)
}

export interface PriceSimulationStep {
  price: number // Цена на этом шаге
  solAmount: number // Количество SOL в позиции
  usdcAmount: number // Количество USDC в позиции
  totalValueUSD: number // Общая стоимость в USD
  activeLiquidity: number // Активная ликвидность на этом уровне цены
}

export interface PriceSimulation {
  steps: PriceSimulationStep[]
  priceRange: {
    min: number
    max: number
    step: number
  }
  position: UserPosition
}
