import { PoolData } from '../types'

interface DataSourceInfoProps {
  poolData: PoolData
}

export default function DataSourceInfo({ poolData }: DataSourceInfoProps) {
  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
      <h3 className="text-lg font-semibold text-white mb-4">Источник данных и расчеты</h3>
      
      <div className="space-y-4">
        {/* Данные из API */}
        <div>
          <div className="text-sm font-medium text-gray-300 mb-2">📡 Данные из API:</div>
          <div className="bg-slate-900/50 rounded-lg p-3 font-mono text-xs text-gray-400">
            <div>GET https://api.raydium.io/v2/main/info?poolId={poolData.poolId}</div>
          </div>
          <div className="mt-2 space-y-1 text-sm text-gray-400">
            <div>✅ TVL: {poolData.tvl ? `$${poolData.tvl.toLocaleString('en-US', { maximumFractionDigits: 2 })}` : 'N/A'}</div>
            <div>✅ Volume 24H: {poolData.volume24h ? `$${poolData.volume24h.toLocaleString('en-US', { maximumFractionDigits: 2 })}` : 'N/A'}</div>
            <div>✅ Total Volume: {poolData.totalVolume ? `$${poolData.totalVolume.toLocaleString('en-US', { maximumFractionDigits: 2 })}` : 'N/A'}</div>
          </div>
        </div>

        {/* Рассчитанные данные */}
        <div>
          <div className="text-sm font-medium text-gray-300 mb-2">
            📊 Рассчитанные данные (API не предоставляет Fees и APR):
          </div>
          <div className="bg-slate-900/50 rounded-lg p-3 space-y-2 text-sm">
            <div className="text-gray-400">
              <div className="font-medium text-white mb-1">Fees 24H (рассчитано математически):</div>
              <div className="font-mono text-xs">
                Fees = Volume 24H × Tier Fee
              </div>
              <div className="mt-1">
                = ${poolData.volume24h?.toLocaleString('en-US', { maximumFractionDigits: 2 }) || 0} × {poolData.tierFee}%
              </div>
              <div className="text-green-400 font-semibold mt-1">
                = ${poolData.fees24h?.toLocaleString('en-US', { maximumFractionDigits: 2 }) || 0}
              </div>
            </div>
            
            <div className="pt-2 border-t border-slate-700 text-gray-400">
              <div className="font-medium text-white mb-1">APR 24H (рассчитано математически):</div>
              <div className="font-mono text-xs">
                APR = (Fees 24H / TVL) × 365 × 100
              </div>
              <div className="mt-1">
                = (${poolData.fees24h?.toLocaleString('en-US', { maximumFractionDigits: 2 }) || 0} / ${poolData.tvl?.toLocaleString('en-US', { maximumFractionDigits: 2 }) || 0}) × 365 × 100
              </div>
              <div className="text-purple-400 font-semibold mt-1">
                = {poolData.apr24h?.toFixed(2) || 0}%
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
