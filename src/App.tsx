import { useState, useEffect } from 'react'
import { PoolData } from './types'
import { fetchPoolData } from './lib/raydiumApi'
import { calculatePoolMetrics } from './lib/calculations'
import PoolDashboard from './components/PoolDashboard'

const DEFAULT_POOL_ID = '3ucNos4NbumPLZNWztqGHNFFgkHeRMBQAVemeeomsUxv'

function App() {
  const [poolId, setPoolId] = useState(DEFAULT_POOL_ID)
  const [poolData, setPoolData] = useState<PoolData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadPoolData = async () => {
    if (!poolId.trim()) {
      setError('Введите Pool ID')
      return
    }

    setLoading(true)
    setError(null)

    try {
      console.log('🚀 Начало загрузки данных пула...')
      const data = await fetchPoolData(poolId.trim())
      
      if (data) {
        // Рассчитываем дополнительные метрики
        const calculatedData = calculatePoolMetrics(data)
        console.log('✅ Данные пула загружены и рассчитаны:', calculatedData)
        setPoolData(calculatedData)
      } else {
        setError('Не удалось загрузить данные пула. Проверьте правильность Pool ID.')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Неизвестная ошибка'
      console.error('❌ Ошибка при загрузке:', err)
      setError(`Ошибка: ${errorMessage}`)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPoolData()
  }, [])

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            Raydium Pool Dashboard
          </h1>
          <p className="text-gray-300">
            Интерактивный дашборд для анализа позиций в concentrated liquidity пулах Raydium
          </p>
        </div>

        <div className="mb-6">
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Pool ID (адрес пула Raydium CLMM)
              </label>
              <input
                type="text"
                value={poolId}
                onChange={(e) => setPoolId(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && loadPoolData()}
                className="w-full px-4 py-2 bg-slate-800 text-white rounded-lg border border-slate-700 focus:border-purple-500 focus:outline-none"
                placeholder="e.g. 3ucNos4NbumPLZNWztqGHNFFgkHeRMBQAVemeeomsUxv"
              />
            </div>
            <button
              onClick={loadPoolData}
              disabled={loading || !poolId.trim()}
              className="px-6 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors"
            >
              {loading ? 'Загрузка...' : 'Загрузить пул'}
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-900/50 border border-red-500 rounded-lg text-red-200">
            <div className="font-semibold mb-2">⚠️ Ошибка</div>
            <div className="text-sm">{error}</div>
          </div>
        )}

        {poolData && <PoolDashboard poolData={poolData} />}
      </div>
    </main>
  )
}

export default App
