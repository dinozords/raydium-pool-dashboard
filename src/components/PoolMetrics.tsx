import { useState, useEffect } from 'react'
import { PoolData } from '../types'
import { formatCurrency, formatPercent } from '../lib/calculations'
import { getTickSpacingInfo, getMinPriceStep } from '../lib/tickSpacing'
import { getCurrentSOLPrice } from '../lib/priceApi'

interface PoolMetricsProps {
  poolData: PoolData
}

export default function PoolMetrics({ poolData }: PoolMetricsProps) {
  const [currentPrice, setCurrentPrice] = useState<number | null>(null)
  const [loadingPrice, setLoadingPrice] = useState(false)

  // Загрузка текущей цены SOL
  useEffect(() => {
    const loadPrice = async () => {
      setLoadingPrice(true)
      try {
        const price = await getCurrentSOLPrice()
        setCurrentPrice(price)
      } catch (error) {
        console.error('Ошибка загрузки цены:', error)
      } finally {
        setLoadingPrice(false)
      }
    }
    loadPrice()
  }, [])

  // Получаем информацию о tick spacing для текущей цены
  const tickSpacingInfo = getTickSpacingInfo(poolData.tierFee)
  const minPriceStep = currentPrice ? getMinPriceStep(poolData.tierFee, currentPrice) : tickSpacingInfo.minPriceStep
  
  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
      <h2 className="text-xl font-semibold text-white mb-6">Метрики пула</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Liquidity */}
        <div className="bg-slate-900/50 rounded-lg p-4">
          <div className="text-sm text-gray-400 mb-2">Liquidity (TVL)</div>
          <div className="text-2xl font-bold text-white">
            {poolData.tvl ? formatCurrency(poolData.tvl) : 'N/A'}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {poolData.dataSource === 'api' ? '📡 Из API' : '📊 Рассчитано'}
          </div>
        </div>

        {/* Volume 24H */}
        <div className="bg-slate-900/50 rounded-lg p-4">
          <div className="text-sm text-gray-400 mb-2">Volume 24H</div>
          <div className="text-2xl font-bold text-blue-400">
            {poolData.volume24h ? formatCurrency(poolData.volume24h) : 'N/A'}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {poolData.dataSource === 'api' ? '📡 Из API' : '📊 Рассчитано'}
          </div>
        </div>

        {/* Fees 24H */}
        <div className="bg-slate-900/50 rounded-lg p-4">
          <div className="text-sm text-gray-400 mb-2">Fees 24H</div>
          <div className="text-2xl font-bold text-green-400">
            {poolData.fees24h ? formatCurrency(poolData.fees24h) : 'N/A'}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            📊 Рассчитано: Volume × {poolData.tierFee}%
          </div>
        </div>

        {/* APR 24H */}
        <div className="bg-slate-900/50 rounded-lg p-4">
          <div className="text-sm text-gray-400 mb-2">APR 24H</div>
          <div className="text-2xl font-bold text-purple-400">
            {poolData.apr24h ? formatPercent(poolData.apr24h) : 'N/A'}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            📊 Рассчитано: (Fees / TVL) × 365 × 100
          </div>
        </div>
      </div>

      {/* Дополнительная информация */}
      <div className="mt-6 pt-6 border-t border-slate-700">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
          <div>
            <div className="text-gray-400 mb-1">Tier Fee</div>
            <div className="text-white font-semibold">{poolData.tierFee}%</div>
          </div>
          <div>
            <div className="text-gray-400 mb-1">Tick Spacing</div>
            <div className="text-white font-semibold">{tickSpacingInfo.tickSpacing}</div>
            {currentPrice && (
              <div className="text-xs text-gray-500 mt-1">
                Мин. шаг: ${minPriceStep.toFixed(4)}
                <br />
                <span className="text-purple-400">При цене: ${currentPrice.toFixed(2)}</span>
              </div>
            )}
            {!currentPrice && !loadingPrice && (
              <div className="text-xs text-gray-500 mt-1">
                Мин. шаг: ${minPriceStep.toFixed(4)}
              </div>
            )}
            {loadingPrice && (
              <div className="text-xs text-gray-500 mt-1">Загрузка цены...</div>
            )}
          </div>
          <div>
            <div className="text-gray-400 mb-1">Total Volume</div>
            <div className="text-white font-semibold">
              {poolData.totalVolume ? formatCurrency(poolData.totalVolume) : 'N/A'}
            </div>
          </div>
          <div>
            <div className="text-gray-400 mb-1">Pool ID</div>
            <div className="text-white font-mono text-xs break-all">{poolData.poolId}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
