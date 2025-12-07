import { PoolData } from '../types'

interface RawDataDisplayProps {
  poolData: PoolData
}

export default function RawDataDisplay({ poolData }: RawDataDisplayProps) {
  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
      <h3 className="text-lg font-semibold text-white mb-4">
        🔍 Сырые данные из API
      </h3>

      <div className="bg-slate-900/50 rounded-lg p-4 font-mono text-xs">
        <div className="text-gray-400 mb-2">HTTP Запрос:</div>
        <div className="text-green-400 mb-4">
          GET https://api.raydium.io/v2/main/info?poolId={poolData.poolId}
        </div>

        <div className="text-gray-400 mb-2">Ответ API (JSON):</div>
        <pre className="text-gray-300 overflow-x-auto">
{JSON.stringify({
  tvl: poolData.tvl,
  volume24h: poolData.volume24h,
  totalvolume: poolData.totalVolume,
}, null, 2)}
        </pre>
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
        <div className="bg-slate-900/50 rounded-lg p-3">
          <div className="text-gray-400 text-xs mb-1">TVL (число)</div>
          <div className="text-white font-mono text-lg">
            {poolData.tvl?.toLocaleString('en-US', { maximumFractionDigits: 2 }) || 'N/A'}
          </div>
        </div>
        <div className="bg-slate-900/50 rounded-lg p-3">
          <div className="text-gray-400 text-xs mb-1">Volume 24H (число)</div>
          <div className="text-white font-mono text-lg">
            {poolData.volume24h?.toLocaleString('en-US', { maximumFractionDigits: 2 }) || 'N/A'}
          </div>
        </div>
        <div className="bg-slate-900/50 rounded-lg p-3">
          <div className="text-gray-400 text-xs mb-1">Total Volume (число)</div>
          <div className="text-white font-mono text-lg">
            {poolData.totalVolume?.toLocaleString('en-US', { maximumFractionDigits: 2 }) || 'N/A'}
          </div>
        </div>
      </div>
    </div>
  )
}
