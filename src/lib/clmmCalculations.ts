/**
 * Расчеты для CLMM (Concentrated Liquidity Market Maker) позиций
 * Основано на формулах из Raydium CLMM контракта (аналог Uniswap v3)
 */

import type { UserPosition, PriceSimulationStep } from '../types/position'

/**
 * Конвертация цены в sqrtPrice (Q64.64 формат)
 */
export function priceToSqrtPriceX64(price: number): bigint {
  const sqrtPrice = Math.sqrt(price)
  const Q64 = BigInt('18446744073709551616') // 2^64
  return BigInt(Math.floor(sqrtPrice * Number(Q64)))
}

/**
 * Конвертация sqrtPrice (Q64.64) в цену
 */
export function sqrtPriceX64ToPrice(sqrtPriceX64: bigint): number {
  const Q64 = BigInt('18446744073709551616') // 2^64
  const sqrtPrice = Number(sqrtPriceX64) / Number(Q64)
  return sqrtPrice * sqrtPrice
}

/**
 * Расчет liquidity (L) из количества токенов A и B при текущей цене
 * L = sqrt(x * y) где x и y - количества токенов в позиции
 * 
 * Для CLMM с учетом текущей цены:
 * Если цена внутри диапазона [pL, pH]:
 *   x = L * (1/√p - 1/√pH)
 *   y = L * (√p - √pL)
 * 
 * Решая систему уравнений, получаем:
 *   L = sqrt(x * y) при условии, что цена находится в диапазоне
 */
export function calculateLiquidityFromAmounts(
  amountA: number,
  amountB: number,
  currentPrice: number
): number {
  if (amountA <= 0 && amountB <= 0) return 0
  
  // Если только токен A (SOL)
  if (amountB === 0) {
    // Вся позиция в токене A, цена выше диапазона
    return amountA * Math.sqrt(currentPrice)
  }
  
  // Если только токен B (USDC)
  if (amountA === 0) {
    // Вся позиция в токене B, цена ниже диапазона
    return amountB / Math.sqrt(currentPrice)
  }
  
  // Оба токена присутствуют, цена внутри диапазона
  // L = sqrt(x * y) где x = amountA, y = amountB
  return Math.sqrt(amountA * amountB)
}

/**
 * Расчет диапазона цены (priceLower, priceUpper) из количества токенов
 * и текущей цены
 * 
 * Для позиции с amountA и amountB при цене p:
 * Если оба токена присутствуют, диапазон определяется так, чтобы
 * при текущей цене распределение было оптимальным
 */
export function calculatePriceRange(
  amountA: number,
  amountB: number,
  currentPrice: number
): { priceLower: number; priceUpper: number } {
  if (amountA <= 0 && amountB <= 0) {
    return { priceLower: currentPrice * 0.9, priceUpper: currentPrice * 1.1 }
  }
  
  // Если только токен A, цена выше диапазона
  if (amountB === 0) {
    return {
      priceLower: currentPrice * 0.5,
      priceUpper: currentPrice * 2.0,
    }
  }
  
  // Если только токен B, цена ниже диапазона
  if (amountA === 0) {
    return {
      priceLower: currentPrice * 0.5,
      priceUpper: currentPrice * 2.0,
    }
  }
  
  // Оба токена присутствуют
  // Рассчитываем диапазон так, чтобы текущая цена была примерно в центре
  const ratio = amountB / amountA // USDC per SOL
  const centerPrice = ratio
  
  // Диапазон ±50% от центральной цены
  return {
    priceLower: centerPrice * 0.5,
    priceUpper: centerPrice * 2.0,
  }
}

/**
 * Расчет количества токенов A и B при заданной цене
 * Формулы из CLMM (Uniswap v3):
 * 
 * При цене p внутри [pL, pH]:
 *   amountA = L * (1/√p - 1/√pH)
 *   amountB = L * (√p - √pL)
 * 
 * Если p < pL: только токен B (amountA = 0, amountB = L * (√pH - √pL))
 * Если p > pH: только токен A (amountA = L * (1/√pL - 1/√pH), amountB = 0)
 */
export function calculateTokenAmountsAtPrice(
  liquidity: number,
  price: number,
  priceLower: number,
  priceUpper: number
): { amountA: number; amountB: number } {
  if (liquidity <= 0) {
    return { amountA: 0, amountB: 0 }
  }
  
  const sqrtP = Math.sqrt(price)
  const sqrtPL = Math.sqrt(priceLower)
  const sqrtPH = Math.sqrt(priceUpper)
  
  let amountA = 0
  let amountB = 0
  
  if (price < priceLower) {
    // Цена ниже диапазона - только токен B
    amountA = 0
    amountB = liquidity * (sqrtPH - sqrtPL)
  } else if (price > priceUpper) {
    // Цена выше диапазона - только токен A
    amountA = liquidity * (1 / sqrtPL - 1 / sqrtPH)
    amountB = 0
  } else {
    // Цена внутри диапазона - оба токена
    amountA = liquidity * (1 / sqrtP - 1 / sqrtPH)
    amountB = liquidity * (sqrtP - sqrtPL)
  }
  
  return { amountA, amountB }
}

/**
 * Создание позиции пользователя из количества токенов
 */
export function createUserPosition(
  amountA: number,
  amountB: number,
  currentPrice: number
): UserPosition {
  const liquidity = calculateLiquidityFromAmounts(amountA, amountB, currentPrice)
  const { priceLower, priceUpper } = calculatePriceRange(amountA, amountB, currentPrice)
  
  return {
    amountA,
    amountB,
    currentPrice,
    priceLower,
    priceUpper,
    liquidity,
  }
}

/**
 * Симуляция изменения цены с заданным шагом
 */
export function simulatePriceChange(
  position: UserPosition,
  priceMin: number,
  priceMax: number,
  priceStep: number
): PriceSimulationStep[] {
  const steps: PriceSimulationStep[] = []
  
  for (let price = priceMin; price <= priceMax; price += priceStep) {
    const { amountA, amountB } = calculateTokenAmountsAtPrice(
      position.liquidity,
      price,
      position.priceLower,
      position.priceUpper
    )
    
    // Предполагаем, что цена SOL = price (USDC per SOL)
    const totalValueUSD = amountA * price + amountB
    
    // Активная ликвидность (процент от общей ликвидности, которая активна)
    let activeLiquidity = 0
    if (price >= position.priceLower && price <= position.priceUpper) {
      // Внутри диапазона - вся ликвидность активна
      activeLiquidity = 100
    } else {
      // Вне диапазона - ликвидность не активна
      activeLiquidity = 0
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
