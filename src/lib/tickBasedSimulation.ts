/**
 * Симуляция изменения цены с использованием реальных tick spacing
 * Основано на дискретных уровнях цены в CLMM
 */

import type { UserPosition, PriceSimulationStep } from '../types/position'
import { calculateTokenAmountsAtPrice } from './clmmCalculations'
import { priceToTick, tickToPrice, roundTickToSpacing, getTickSpacingForFeeTier } from './tickSpacing'

/**
 * Симуляция изменения цены с использованием реальных tick spacing
 * Цена изменяется только на дискретных уровнях (ticks)
 */
export function simulatePriceChangeWithTickSpacing(
  position: UserPosition,
  startPrice: number,
  endPrice: number,
  tierFee: number
): PriceSimulationStep[] {
  const steps: PriceSimulationStep[] = []
  const tickSpacing = getTickSpacingForFeeTier(tierFee)
  
  // Конвертируем цены в тики
  const startTick = priceToTick(startPrice)
  const endTick = priceToTick(endPrice)
  
  // Округляем до валидных тиков
  const startTickRounded = roundTickToSpacing(startTick, tickSpacing)
  const endTickRounded = roundTickToSpacing(endTick, tickSpacing)
  
  // Определяем направление (вверх или вниз)
  const direction = endTickRounded > startTickRounded ? 1 : -1
  const stepTicks = direction * tickSpacing
  
  // Генерируем шаги по тикам
  for (let tick = startTickRounded; 
       direction > 0 ? tick <= endTickRounded : tick >= endTickRounded; 
       tick += stepTicks) {
    
    const price = tickToPrice(tick)
    const { amountA, amountB } = calculateTokenAmountsAtPrice(
      position.liquidity,
      price,
      position.priceLower,
      position.priceUpper
    )
    
    const totalValueUSD = amountA * price + amountB
    
    // Активная ликвидность
    let activeLiquidity = 0
    if (price >= position.priceLower && price <= position.priceUpper) {
      activeLiquidity = 100
    }
    
    steps.push({
      price,
      solAmount: amountA,
      usdcAmount: amountB,
      totalValueUSD,
      activeLiquidity,
    })
  }
  
  return steps
}

/**
 * Симуляция падения цены на определенный процент с использованием tick spacing
 */
export function simulatePriceDropWithTickSpacing(
  position: UserPosition,
  currentPrice: number,
  dropPercent: number,
  tierFee: number
): PriceSimulationStep[] {
  const targetPrice = currentPrice * (1 - dropPercent / 100)
  return simulatePriceChangeWithTickSpacing(position, currentPrice, targetPrice, tierFee)
}
