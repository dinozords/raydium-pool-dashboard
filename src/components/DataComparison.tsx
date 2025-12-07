import { PoolData } from '../types'
import { formatCurrency, formatPercent } from '../lib/calculations'

interface DataComparisonProps {
  poolData: PoolData
}

// Данные из официального UI Raydium для пула 3ucNos4NbumPLZNWztqGHNFFgkHeRMBQAVemeeomsUxv
// SOL/USDC pool с tier fee 0.04%
const RAYDIUM_UI_DATA: Record<string, {
  liquidity: number
  volume24h: number
  fees24h: number
  apr24h: number
}> = {
  '3ucNos4NbumPLZNWztqGHNFFgkHeRMBQAVemeeomsUxv': {
    liquidity: 12595768,       // $12,595,768
    volume24h: 11118648,      // $11,118,648
    fees24h: 4447,            // $4,447
    apr24h: 13.35,            // 13.35%
  },
  // Старые данные для другого пула
  '3nMFwZXwY1s1M5s8vYAHqd4wGs4iSxXE4LRoUMMYqEgF': {
    liquidity: 1174914.94,
    volume24h: 10748509.01,
    fees24h: 1074.85,
    apr24h: 0,
  },
}

function getRaydiumUIData(poolId: string) {
  return RAYDIUM_UI_DATA[poolId] || {
    liquidity: 0,
    volume24h: 0,
    fees24h: 0,
    apr24h: 0,
  }
}

export default function DataComparison({ poolData }: DataComparisonProps) {
  const uiData = getRaydiumUIData(poolData.poolId)
  
  // Рассчитываем разницу
  const liquidityDiff = poolData.tvl && uiData.liquidity
    ? ((poolData.tvl - uiData.liquidity) / uiData.liquidity) * 100
    : 0

  const volumeDiff = poolData.volume24h && uiData.volume24h
    ? ((poolData.volume24h - uiData.volume24h) / uiData.volume24h) * 100
    : 0

  const feesDiff = poolData.fees24h && uiData.fees24h
    ? ((poolData.fees24h - uiData.fees24h) / uiData.fees24h) * 100
    : 0

  const aprDiff = poolData.apr24h && uiData.apr24h
    ? ((poolData.apr24h - uiData.apr24h) / uiData.apr24h) * 100
    : 0

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
      <h3 className="text-lg font-semibold text-white mb-4">
        📊 Сравнение с официальным UI Raydium
      </h3>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700">
              <th className="text-left py-3 px-4 text-gray-400 font-medium">Метрика</th>
              <th className="text-right py-3 px-4 text-gray-400 font-medium">Наш дашборд</th>
              <th className="text-right py-3 px-4 text-gray-400 font-medium">Raydium UI</th>
              <th className="text-right py-3 px-4 text-gray-400 font-medium">Разница</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-slate-700/50">
              <td className="py-3 px-4 text-gray-300">Liquidity (TVL)</td>
              <td className="py-3 px-4 text-right text-white font-semibold">
                {poolData.tvl ? formatCurrency(poolData.tvl) : 'N/A'}
              </td>
              <td className="py-3 px-4 text-right text-gray-400">
                {uiData.liquidity > 0 ? formatCurrency(uiData.liquidity) : 'N/A'}
              </td>
              <td className={`py-3 px-4 text-right font-semibold ${
                Math.abs(liquidityDiff) < 1 ? 'text-green-400' : 'text-yellow-400'
              }`}>
                {liquidityDiff > 0 ? '+' : ''}{liquidityDiff.toFixed(2)}%
              </td>
            </tr>

            <tr className="border-b border-slate-700/50">
              <td className="py-3 px-4 text-gray-300">Volume 24H</td>
              <td className="py-3 px-4 text-right text-white font-semibold">
                {poolData.volume24h ? formatCurrency(poolData.volume24h) : 'N/A'}
              </td>
              <td className="py-3 px-4 text-right text-gray-400">
                {uiData.volume24h > 0 ? formatCurrency(uiData.volume24h) : 'N/A'}
              </td>
              <td className={`py-3 px-4 text-right font-semibold ${
                Math.abs(volumeDiff) < 1 ? 'text-green-400' : 'text-yellow-400'
              }`}>
                {volumeDiff > 0 ? '+' : ''}{volumeDiff.toFixed(2)}%
              </td>
            </tr>

            <tr className="border-b border-slate-700/50">
              <td className="py-3 px-4 text-gray-300">Fees 24H</td>
              <td className="py-3 px-4 text-right text-white font-semibold">
                {poolData.fees24h ? formatCurrency(poolData.fees24h) : 'N/A'}
              </td>
              <td className="py-3 px-4 text-right text-gray-400">
                {uiData.fees24h > 0 ? formatCurrency(uiData.fees24h) : 'N/A'}
              </td>
              <td className={`py-3 px-4 text-right font-semibold ${
                Math.abs(feesDiff) < 1 ? 'text-green-400' : 'text-yellow-400'
              }`}>
                {feesDiff > 0 ? '+' : ''}{feesDiff.toFixed(2)}%
              </td>
            </tr>

            <tr>
              <td className="py-3 px-4 text-gray-300">APR 24H</td>
              <td className="py-3 px-4 text-right text-white font-semibold">
                {poolData.apr24h ? formatPercent(poolData.apr24h) : 'N/A'}
              </td>
              <td className="py-3 px-4 text-right text-gray-400">
                {uiData.apr24h > 0 ? formatPercent(uiData.apr24h) : 'N/A'}
              </td>
              <td className={`py-3 px-4 text-right font-semibold ${
                Math.abs(aprDiff) < 1 ? 'text-green-400' : 'text-yellow-400'
              }`}>
                {uiData.apr24h > 0 ? (aprDiff > 0 ? '+' : '') + aprDiff.toFixed(2) + '%' : '-'}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Анализ различий */}
      {(Math.abs(liquidityDiff) > 1 || Math.abs(volumeDiff) > 1 || Math.abs(feesDiff) > 1) && (
        <div className="mt-4 p-4 bg-yellow-900/20 border border-yellow-600/50 rounded-lg">
          <div className="text-sm text-yellow-200">
            <div className="font-semibold mb-2">⚠️ Обнаружены расхождения:</div>
            <ul className="list-disc list-inside space-y-1 text-xs">
              {Math.abs(liquidityDiff) > 1 && (
                <li>Liquidity отличается на {Math.abs(liquidityDiff).toFixed(2)}%</li>
              )}
              {Math.abs(volumeDiff) > 1 && (
                <li>Volume 24H отличается на {Math.abs(volumeDiff).toFixed(2)}%</li>
              )}
              {Math.abs(feesDiff) > 1 && (
                <li>Fees 24H отличается на {Math.abs(feesDiff).toFixed(2)}%</li>
              )}
            </ul>
            <div className="mt-2 text-xs text-yellow-300">
              💡 Возможные причины: разные источники данных, время обновления, или разные методы расчета
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
