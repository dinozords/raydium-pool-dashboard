/**
 * Стратегия хеджирования позиции в CLMM пуле
 * На основе таблицы ребалансировки определяет точки закрытия/наращивания шорта
 */

import type { UserPosition } from '../types/position'
import { calculateRebalancingForPercentChange } from './rebalancingSize'

export interface HedgingPoint {
  priceChangePercent: number
  newPrice: number
  solInPool: number
  usdcInPool: number
  solChange: number
  action: 'close_short' | 'increase_short' | 'no_action'
  shortAmount: number // Количество SOL для шорта
  reason: string
}

export interface HedgingStrategy {
  initialShort: number // Начальный шорт (эквивалент SOL в пуле)
  points: HedgingPoint[]
}

/**
 * Расчет стратегии хеджирования на основе таблицы ребалансировки
 */
export function calculateHedgingStrategy(
  position: UserPosition,
  currentPrice: number,
  stepPercent: number = 0.15,
  maxPercent: number = 20.0
): HedgingStrategy {
  // Начальный шорт = количество SOL, которое пользователь ввел (amountA)
  // Это исходное количество SOL, которое пользователь положил в пул
  const initialShort = position.amountA

  const points: HedgingPoint[] = []

  // Получаем текущее распределение при текущей цене
  const currentAmounts = calculateRebalancingForPercentChange(
    position,
    currentPrice,
    0,
    'down'
  )
  const currentSolInPool = currentAmounts.newSolAmount

  // Анализируем изменения при падении цены (нужно наращивать шорт)
  for (let percent = stepPercent; percent <= maxPercent; percent += stepPercent) {
    const rebalancing = calculateRebalancingForPercentChange(
      position,
      currentPrice,
      percent,
      'down'
    )

    // При падении цены SOL в пуле увеличивается
    // Нужно нарастить шорт на разницу между новым и текущим количеством SOL
    const solIncrease = rebalancing.newSolAmount - currentSolInPool
    const newShortAmount = initialShort + solIncrease

    points.push({
      priceChangePercent: -percent,
      newPrice: rebalancing.newPrice,
      solInPool: rebalancing.newSolAmount,
      usdcInPool: rebalancing.newUsdcAmount,
      solChange: solIncrease,
      action: solIncrease > 0.0001 ? 'increase_short' : 'no_action', // Порог для действия
      shortAmount: newShortAmount,
      reason: solIncrease > 0.0001
        ? `SOL в пуле увеличился на ${solIncrease.toFixed(4)}, нужно нарастить шорт`
        : 'Изменение незначительно',
    })
  }

  // Анализируем изменения при росте цены (нужно закрывать шорт)
  for (let percent = stepPercent; percent <= maxPercent; percent += stepPercent) {
    const rebalancing = calculateRebalancingForPercentChange(
      position,
      currentPrice,
      percent,
      'up'
    )

    // При росте цены SOL в пуле уменьшается
    // Нужно закрыть часть шорта на разницу между текущим и новым количеством SOL
    const solDecrease = currentSolInPool - rebalancing.newSolAmount
    const newShortAmount = Math.max(0, initialShort - solDecrease)

    points.push({
      priceChangePercent: percent,
      newPrice: rebalancing.newPrice,
      solInPool: rebalancing.newSolAmount,
      usdcInPool: rebalancing.newUsdcAmount,
      solChange: -solDecrease, // Отрицательное значение для отображения
      action: solDecrease > 0.0001 ? 'close_short' : 'no_action', // Порог для действия
      shortAmount: newShortAmount,
      reason: solDecrease > 0.0001
        ? `SOL в пуле уменьшился на ${solDecrease.toFixed(4)}, нужно закрыть шорт`
        : 'Изменение незначительно',
    })
  }

  // Сортируем по изменению цены
  points.sort((a, b) => a.priceChangePercent - b.priceChangePercent)

  return {
    initialShort,
    points,
  }
}

/**
 * Получение рекомендаций по хеджированию для конкретного изменения цены
 */
export function getHedgingRecommendation(
  strategy: HedgingStrategy,
  priceChangePercent: number
): HedgingPoint | null {
  // Находим ближайшую точку
  const closestPoint = strategy.points.reduce((closest, point) => {
    const currentDiff = Math.abs(point.priceChangePercent - priceChangePercent)
    const closestDiff = Math.abs(closest.priceChangePercent - priceChangePercent)
    return currentDiff < closestDiff ? point : closest
  })

  return closestPoint
}
