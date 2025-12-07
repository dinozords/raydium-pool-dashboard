/**
 * Расчет размера ребалансировки на один tick spacing
 * Показывает, сколько токенов перераспределится при движении цены на один tick
 */

import type { UserPosition } from '../types/position'
import { calculateTokenAmountsAtPrice } from './clmmCalculations'
import { priceToTick, tickToPrice, getTickSpacingForFeeTier } from './tickSpacing'

/**
 * Расчет размера ребалансировки при движении цены на один tick spacing
 * Возвращает изменение количества токенов A и B
 */
export function calculateRebalancingSize(
  position: UserPosition,
  currentPrice: number,
  tierFee: number,
  direction: 'up' | 'down' = 'down'
): {
  priceChange: number
  solChange: number
  usdcChange: number
  newPrice: number
  newSolAmount: number
  newUsdcAmount: number
} {
  const tickSpacing = getTickSpacingForFeeTier(tierFee)
  const currentTick = priceToTick(currentPrice)
  
  // Округляем текущий тик до валидного
  const currentTickRounded = Math.floor(currentTick / tickSpacing) * tickSpacing
  
  // Следующий тик в зависимости от направления
  const nextTick = direction === 'up' 
    ? currentTickRounded + tickSpacing 
    : currentTickRounded - tickSpacing
  
  const nextPrice = tickToPrice(nextTick)
  const priceChange = nextPrice - currentPrice
  
  // Текущее распределение токенов
  const currentAmounts = calculateTokenAmountsAtPrice(
    position.liquidity,
    currentPrice,
    position.priceLower,
    position.priceUpper
  )
  
  // Новое распределение токенов после ребалансировки
  const newAmounts = calculateTokenAmountsAtPrice(
    position.liquidity,
    nextPrice,
    position.priceLower,
    position.priceUpper
  )
  
  // Изменение количества токенов
  const solChange = newAmounts.amountA - currentAmounts.amountA
  const usdcChange = newAmounts.amountB - currentAmounts.amountB
  
  return {
    priceChange,
    solChange,
    usdcChange,
    newPrice: nextPrice,
    newSolAmount: newAmounts.amountA,
    newUsdcAmount: newAmounts.amountB,
  }
}

/**
 * Расчет размера ребалансировки в процентах от текущего количества
 */
export function calculateRebalancingSizePercent(
  position: UserPosition,
  currentPrice: number,
  tierFee: number,
  direction: 'up' | 'down' = 'down'
): {
  priceChangePercent: number
  solChangePercent: number
  usdcChangePercent: number
  rebalancingInfo: {
    priceChange: number
    solChange: number
    usdcChange: number
    newPrice: number
    newSolAmount: number
    newUsdcAmount: number
  }
} {
  const rebalancingInfo = calculateRebalancingSize(position, currentPrice, tierFee, direction)
  
  const currentAmounts = calculateTokenAmountsAtPrice(
    position.liquidity,
    currentPrice,
    position.priceLower,
    position.priceUpper
  )
  
  const priceChangePercent = (rebalancingInfo.priceChange / currentPrice) * 100
  const solChangePercent = currentAmounts.amountA > 0
    ? (rebalancingInfo.solChange / currentAmounts.amountA) * 100
    : 0
  const usdcChangePercent = currentAmounts.amountB > 0
    ? (rebalancingInfo.usdcChange / currentAmounts.amountB) * 100
    : 0
  
  return {
    priceChangePercent,
    solChangePercent,
    usdcChangePercent,
    rebalancingInfo,
  }
}

/**
 * Расчет ребалансировки для заданного процентного изменения цены
 */
export function calculateRebalancingForPercentChange(
  position: UserPosition,
  currentPrice: number,
  percentChange: number,
  direction: 'up' | 'down' = 'down'
): {
  priceChange: number
  priceChangePercent: number
  newPrice: number
  solChange: number
  solChangePercent: number
  usdcChange: number
  usdcChangePercent: number
  newSolAmount: number
  newUsdcAmount: number
  totalValueChange: number
} {
  const priceChangePercent = direction === 'down' ? -Math.abs(percentChange) : Math.abs(percentChange)
  const newPrice = currentPrice * (1 + priceChangePercent / 100)
  const priceChange = newPrice - currentPrice
  
  // Текущее распределение
  const currentAmounts = calculateTokenAmountsAtPrice(
    position.liquidity,
    currentPrice,
    position.priceLower,
    position.priceUpper
  )
  
  // Новое распределение
  const newAmounts = calculateTokenAmountsAtPrice(
    position.liquidity,
    newPrice,
    position.priceLower,
    position.priceUpper
  )
  
  // Изменения
  const solChange = newAmounts.amountA - currentAmounts.amountA
  const usdcChange = newAmounts.amountB - currentAmounts.amountB
  
  const solChangePercent = currentAmounts.amountA > 0
    ? (solChange / currentAmounts.amountA) * 100
    : 0
  const usdcChangePercent = currentAmounts.amountB > 0
    ? (usdcChange / currentAmounts.amountB) * 100
    : 0
  
  const currentTotalValue = currentAmounts.amountA * currentPrice + currentAmounts.amountB
  const newTotalValue = newAmounts.amountA * newPrice + newAmounts.amountB
  const totalValueChange = newTotalValue - currentTotalValue
  
  return {
    priceChange,
    priceChangePercent,
    newPrice,
    solChange,
    solChangePercent,
    usdcChange,
    usdcChangePercent,
    newSolAmount: newAmounts.amountA,
    newUsdcAmount: newAmounts.amountB,
    totalValueChange,
  }
}

/**
 * Генерация таблицы ребалансировки для различных процентных изменений
 */
export function generateRebalancingTable(
  position: UserPosition,
  currentPrice: number,
  stepPercent: number = 0.15,
  maxPercent: number = 3.0
): {
  down: Array<{
    percentChange: number
    priceChange: number
    newPrice: number
    solChange: number
    solChangePercent: number
    usdcChange: number
    usdcChangePercent: number
    newSolAmount: number
    newUsdcAmount: number
    totalValueChange: number
  }>
  up: Array<{
    percentChange: number
    priceChange: number
    newPrice: number
    solChange: number
    solChangePercent: number
    usdcChange: number
    usdcChangePercent: number
    newSolAmount: number
    newUsdcAmount: number
    totalValueChange: number
  }>
} {
  const down: any[] = []
  const up: any[] = []
  
  for (let percent = stepPercent; percent <= maxPercent; percent += stepPercent) {
    const downRebalancing = calculateRebalancingForPercentChange(
      position,
      currentPrice,
      percent,
      'down'
    )
    down.push({
      percentChange: percent,
      ...downRebalancing,
    })
    
    const upRebalancing = calculateRebalancingForPercentChange(
      position,
      currentPrice,
      percent,
      'up'
    )
    up.push({
      percentChange: percent,
      ...upRebalancing,
    })
  }
  
  return { down, up }
}

/**
 * Полная информация о ребалансировке для отображения
 */
export function getRebalancingInfo(
  position: UserPosition,
  currentPrice: number,
  tierFee: number
): {
  tickSpacing: number
  minPriceStep: number
  rebalancingDown: {
    priceChange: number
    priceChangePercent: number
    solChange: number
    solChangePercent: number
    usdcChange: number
    usdcChangePercent: number
    newPrice: number
    newSolAmount: number
    newUsdcAmount: number
  }
  rebalancingUp: {
    priceChange: number
    priceChangePercent: number
    solChange: number
    solChangePercent: number
    usdcChange: number
    usdcChangePercent: number
    newPrice: number
    newSolAmount: number
    newUsdcAmount: number
  }
} {
  const tickSpacing = getTickSpacingForFeeTier(tierFee)
  const currentTick = priceToTick(currentPrice)
  const currentTickRounded = Math.floor(currentTick / tickSpacing) * tickSpacing
  const nextTickUp = currentTickRounded + tickSpacing
  const nextPriceUp = tickToPrice(nextTickUp)
  const minPriceStep = nextPriceUp - currentPrice
  
  const down = calculateRebalancingSizePercent(position, currentPrice, tierFee, 'down')
  const up = calculateRebalancingSizePercent(position, currentPrice, tierFee, 'up')
  
  return {
    tickSpacing,
    minPriceStep,
    rebalancingDown: {
      ...down.rebalancingInfo,
      priceChangePercent: down.priceChangePercent,
      solChangePercent: down.solChangePercent,
      usdcChangePercent: down.usdcChangePercent,
    },
    rebalancingUp: {
      ...up.rebalancingInfo,
      priceChangePercent: up.priceChangePercent,
      solChangePercent: up.solChangePercent,
      usdcChangePercent: up.usdcChangePercent,
    },
  }
}
