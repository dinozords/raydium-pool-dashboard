import { useState, useEffect } from 'react'
import { PoolData } from '../types'
import { UserPosition, PriceSimulationStep } from '../types/position'
import { createUserPosition, simulatePriceChange } from '../lib/clmmCalculations'
import { simulatePriceDropWithTickSpacing } from '../lib/tickBasedSimulation'
import { getRebalancingInfo, generateRebalancingTable } from '../lib/rebalancingSize'
import { getCurrentSOLPrice } from '../lib/priceApi'
import { formatCurrency } from '../lib/calculations'
import { getTickSpacingInfo, getMinPriceStep } from '../lib/tickSpacing'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

interface PositionSimulatorProps {
  poolData: PoolData
  onPositionChange?: (position: UserPosition | null) => void
  onPriceChange?: (price: number) => void
}

export default function PositionSimulator({ poolData, onPositionChange, onPriceChange }: PositionSimulatorProps) {
  const [solAmount, setSolAmount] = useState<string>('')
  const [usdcAmount, setUsdcAmount] = useState<string>('')
  const [currentPrice, setCurrentPrice] = useState<number>(150)
  const [position, setPosition] = useState<UserPosition | null>(null)
  const [simulationSteps, setSimulationSteps] = useState<PriceSimulationStep[]>([])
  const [priceRange, setPriceRange] = useState<number>(20) // Диапазон ±20 от текущей цены
  const [priceStep, setPriceStep] = useState<string>('1')
  const [loadingPrice, setLoadingPrice] = useState(false)
  const [useTickSpacing, setUseTickSpacing] = useState<boolean>(true) // Использовать реальные tick spacing
  const [simulationDropPercent, setSimulationDropPercent] = useState<number>(20) // Падение на 20%
  
  // Автоматический расчет min и max на основе текущей цены и диапазона
  const priceMin = currentPrice - priceRange
  const priceMax = currentPrice + priceRange
  
  // Получение информации о минимальном шаге цены (tick spacing)
  const tickSpacingInfo = getTickSpacingInfo(poolData.tierFee)
  const minPriceStep = getMinPriceStep(poolData.tierFee, currentPrice)

  // Загрузка текущей цены SOL
  useEffect(() => {
    const loadPrice = async () => {
      setLoadingPrice(true)
      try {
        const price = await getCurrentSOLPrice()
        setCurrentPrice(price)
        onPriceChange?.(price)
      } catch (error) {
        console.error('Ошибка загрузки цены:', error)
      } finally {
        setLoadingPrice(false)
      }
    }
    loadPrice()
  }, [onPriceChange])

  // Расчет позиции при изменении значений
  useEffect(() => {
    if (solAmount && usdcAmount) {
      const sol = parseFloat(solAmount)
      const usdc = parseFloat(usdcAmount)
      
      if (!isNaN(sol) && !isNaN(usdc) && sol > 0 && usdc > 0) {
        const pos = createUserPosition(sol, usdc, currentPrice)
        setPosition(pos)
        onPositionChange?.(pos)
        
        // Автоматическая симуляция
        if (useTickSpacing) {
          // Используем реальные tick spacing для симуляции падения на 20%
          const steps = simulatePriceDropWithTickSpacing(
            pos,
            currentPrice,
            simulationDropPercent,
            poolData.tierFee
          )
          setSimulationSteps(steps)
        } else {
          // Используем обычную симуляцию с заданным шагом
          const min = currentPrice - priceRange
          const max = currentPrice + priceRange
          const step = parseFloat(priceStep) || 1
          
          if (!isNaN(min) && !isNaN(max) && !isNaN(step) && step > 0 && min > 0) {
            const steps = simulatePriceChange(pos, min, max, step)
            setSimulationSteps(steps)
          }
        }
      } else {
        setPosition(null)
        setSimulationSteps([])
        onPositionChange?.(null)
      }
    } else {
      setPosition(null)
      setSimulationSteps([])
      onPositionChange?.(null)
    }
  }, [solAmount, usdcAmount, currentPrice, priceRange, priceStep, useTickSpacing, simulationDropPercent, poolData.tierFee])

  const handleSimulate = () => {
    if (!position) return
    
    if (useTickSpacing) {
      // Используем реальные tick spacing для симуляции падения
      const steps = simulatePriceDropWithTickSpacing(
        position,
        currentPrice,
        simulationDropPercent,
        poolData.tierFee
      )
      setSimulationSteps(steps)
    } else {
      // Используем обычную симуляцию с заданным шагом
      const min = currentPrice - priceRange
      const max = currentPrice + priceRange
      const step = parseFloat(priceStep) || 1
      
      if (isNaN(step) || step <= 0 || min <= 0) {
        alert('Пожалуйста, введите корректное значение для шага цены')
        return
      }
      
      const steps = simulatePriceChange(position, min, max, step)
      setSimulationSteps(steps)
    }
  }


  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
      <h2 className="text-xl font-semibold text-white mb-6">
        📊 Моделирование позиции в пуле
      </h2>

      {/* Текущая цена SOL */}
      <div className="mb-6 p-4 bg-slate-900/50 rounded-lg">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-sm text-gray-400 mb-1">Текущая цена SOL</div>
            <div className="text-2xl font-bold text-white">
              {loadingPrice ? 'Загрузка...' : `$${currentPrice.toFixed(2)}`}
            </div>
          </div>
          <button
            onClick={async () => {
              setLoadingPrice(true)
              try {
                const price = await getCurrentSOLPrice()
                setCurrentPrice(price)
                onPriceChange?.(price)
              } finally {
                setLoadingPrice(false)
              }
            }}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium transition-colors"
          >
            Обновить
          </button>
        </div>
        
        {/* Информация о минимальном шаге цены и размере ребалансировки */}
        <div className="pt-4 border-t border-slate-700">
          <div className="text-xs text-gray-400 mb-3">📊 Минимальный шаг цены для ребалансировки (Tick Spacing)</div>
          <div className="grid grid-cols-2 gap-4 text-sm mb-4">
            <div>
              <div className="text-gray-400 mb-1">Tick Spacing</div>
              <div className="text-white font-semibold">{tickSpacingInfo.tickSpacing}</div>
            </div>
            <div>
              <div className="text-gray-400 mb-1">Мин. шаг цены</div>
              <div className="text-white font-semibold">
                ${minPriceStep.toFixed(4)} ({tickSpacingInfo.minPriceStepPercent.toFixed(3)}%)
              </div>
            </div>
          </div>
          
          {/* Размер ребалансировки */}
          {position && (
            <div className="mt-4 p-3 bg-purple-900/20 rounded-lg border border-purple-700/50">
              <div className="text-xs text-gray-400 mb-3">💰 Размер ребалансировки на один tick spacing</div>
              {(() => {
                const rebalancingInfo = getRebalancingInfo(position, currentPrice, poolData.tierFee)
                return (
                  <div className="space-y-3">
                    {/* Ребалансировка при падении цены */}
                    <div className="p-2 bg-slate-800/50 rounded">
                      <div className="text-xs text-red-400 font-semibold mb-2">
                        ↓ При падении цены на ${Math.abs(rebalancingInfo.rebalancingDown.priceChange).toFixed(4)} 
                        ({Math.abs(rebalancingInfo.rebalancingDown.priceChangePercent).toFixed(3)}%)
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <div className="text-gray-400">SOL изменится:</div>
                          <div className="text-white font-semibold">
                            {rebalancingInfo.rebalancingDown.solChange >= 0 ? '+' : ''}
                            {rebalancingInfo.rebalancingDown.solChange.toFixed(4)} SOL
                            {rebalancingInfo.rebalancingDown.solChangePercent !== 0 && (
                              <span className="text-gray-400 ml-1">
                                ({rebalancingInfo.rebalancingDown.solChangePercent >= 0 ? '+' : ''}
                                {rebalancingInfo.rebalancingDown.solChangePercent.toFixed(2)}%)
                              </span>
                            )}
                          </div>
                        </div>
                        <div>
                          <div className="text-gray-400">USDC изменится:</div>
                          <div className="text-white font-semibold">
                            {rebalancingInfo.rebalancingDown.usdcChange >= 0 ? '+' : ''}
                            ${rebalancingInfo.rebalancingDown.usdcChange.toFixed(2)}
                            {rebalancingInfo.rebalancingDown.usdcChangePercent !== 0 && (
                              <span className="text-gray-400 ml-1">
                                ({rebalancingInfo.rebalancingDown.usdcChangePercent >= 0 ? '+' : ''}
                                {rebalancingInfo.rebalancingDown.usdcChangePercent.toFixed(2)}%)
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="mt-2 text-xs text-gray-500">
                        Новая цена: ${rebalancingInfo.rebalancingDown.newPrice.toFixed(4)}
                      </div>
                    </div>
                    
                    {/* Ребалансировка при росте цены */}
                    <div className="p-2 bg-slate-800/50 rounded">
                      <div className="text-xs text-green-400 font-semibold mb-2">
                        ↑ При росте цены на ${rebalancingInfo.rebalancingUp.priceChange.toFixed(4)} 
                        ({rebalancingInfo.rebalancingUp.priceChangePercent.toFixed(3)}%)
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <div className="text-gray-400">SOL изменится:</div>
                          <div className="text-white font-semibold">
                            {rebalancingInfo.rebalancingUp.solChange >= 0 ? '+' : ''}
                            {rebalancingInfo.rebalancingUp.solChange.toFixed(4)} SOL
                            {rebalancingInfo.rebalancingUp.solChangePercent !== 0 && (
                              <span className="text-gray-400 ml-1">
                                ({rebalancingInfo.rebalancingUp.solChangePercent >= 0 ? '+' : ''}
                                {rebalancingInfo.rebalancingUp.solChangePercent.toFixed(2)}%)
                              </span>
                            )}
                          </div>
                        </div>
                        <div>
                          <div className="text-gray-400">USDC изменится:</div>
                          <div className="text-white font-semibold">
                            {rebalancingInfo.rebalancingUp.usdcChange >= 0 ? '+' : ''}
                            ${rebalancingInfo.rebalancingUp.usdcChange.toFixed(2)}
                            {rebalancingInfo.rebalancingUp.usdcChangePercent !== 0 && (
                              <span className="text-gray-400 ml-1">
                                ({rebalancingInfo.rebalancingUp.usdcChangePercent >= 0 ? '+' : ''}
                                {rebalancingInfo.rebalancingUp.usdcChangePercent.toFixed(2)}%)
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="mt-2 text-xs text-gray-500">
                        Новая цена: ${rebalancingInfo.rebalancingUp.newPrice.toFixed(4)}
                      </div>
                    </div>
                  </div>
                )
              })()}
            </div>
          )}
          
          {/* Таблица ребалансировки для различных процентных изменений */}
          {position && (
            <div className="mt-6">
              <div className="text-lg font-semibold text-white mb-4">
                📊 Таблица ребалансировки по процентным изменениям цены
              </div>
              
              {(() => {
                const table = generateRebalancingTable(position, currentPrice, 0.15, 20.0)
                
                return (
                  <div className="space-y-6">
                    {/* Таблица при падении цены */}
                    <div>
                      <div className="text-sm font-semibold text-red-400 mb-3">
                        ↓ При падении цены
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b border-slate-700">
                              <th className="text-left py-3 px-4 text-gray-400 font-medium">Изменение цены</th>
                              <th className="text-right py-3 px-4 text-gray-400 font-medium">Новая цена</th>
                              <th className="text-right py-3 px-4 text-gray-400 font-medium">Изменение SOL</th>
                              <th className="text-right py-3 px-4 text-gray-400 font-medium">Изменение USDC</th>
                              <th className="text-right py-3 px-4 text-gray-400 font-medium">Новый SOL</th>
                              <th className="text-right py-3 px-4 text-gray-400 font-medium">Новый USDC</th>
                            </tr>
                          </thead>
                          <tbody>
                            {table.down.map((row: any, index: number) => (
                              <tr
                                key={index}
                                className="border-b border-slate-700/50 hover:bg-slate-800/50"
                              >
                                <td className="py-3 px-4 text-gray-300 font-semibold">
                                  -{row.percentChange.toFixed(2)}%
                                </td>
                                <td className="py-3 px-4 text-right text-white font-mono">
                                  ${row.newPrice.toFixed(4)}
                                </td>
                                <td className={`py-3 px-4 text-right font-semibold ${
                                  row.solChange >= 0 ? 'text-green-400' : 'text-red-400'
                                }`}>
                                  {row.solChange >= 0 ? '+' : ''}{row.solChange.toFixed(4)} SOL
                                  <br />
                                  <span className="text-xs text-gray-400">
                                    ({row.solChangePercent >= 0 ? '+' : ''}{row.solChangePercent.toFixed(2)}%)
                                  </span>
                                </td>
                                <td className={`py-3 px-4 text-right font-semibold ${
                                  row.usdcChange >= 0 ? 'text-green-400' : 'text-red-400'
                                }`}>
                                  {row.usdcChange >= 0 ? '+' : ''}${row.usdcChange.toFixed(2)}
                                  <br />
                                  <span className="text-xs text-gray-400">
                                    ({row.usdcChangePercent >= 0 ? '+' : ''}{row.usdcChangePercent.toFixed(2)}%)
                                  </span>
                                </td>
                                <td className="py-3 px-4 text-right text-white">
                                  {row.newSolAmount.toFixed(4)} SOL
                                </td>
                                <td className="py-3 px-4 text-right text-white">
                                  ${row.newUsdcAmount.toFixed(2)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                    
                    {/* Таблица при росте цены */}
                    <div>
                      <div className="text-sm font-semibold text-green-400 mb-3">
                        ↑ При росте цены
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b border-slate-700">
                              <th className="text-left py-3 px-4 text-gray-400 font-medium">Изменение цены</th>
                              <th className="text-right py-3 px-4 text-gray-400 font-medium">Новая цена</th>
                              <th className="text-right py-3 px-4 text-gray-400 font-medium">Изменение SOL</th>
                              <th className="text-right py-3 px-4 text-gray-400 font-medium">Изменение USDC</th>
                              <th className="text-right py-3 px-4 text-gray-400 font-medium">Новый SOL</th>
                              <th className="text-right py-3 px-4 text-gray-400 font-medium">Новый USDC</th>
                            </tr>
                          </thead>
                          <tbody>
                            {table.up.map((row: any, index: number) => (
                              <tr
                                key={index}
                                className="border-b border-slate-700/50 hover:bg-slate-800/50"
                              >
                                <td className="py-3 px-4 text-gray-300 font-semibold">
                                  +{row.percentChange.toFixed(2)}%
                                </td>
                                <td className="py-3 px-4 text-right text-white font-mono">
                                  ${row.newPrice.toFixed(4)}
                                </td>
                                <td className={`py-3 px-4 text-right font-semibold ${
                                  row.solChange >= 0 ? 'text-green-400' : 'text-red-400'
                                }`}>
                                  {row.solChange >= 0 ? '+' : ''}{row.solChange.toFixed(4)} SOL
                                  <br />
                                  <span className="text-xs text-gray-400">
                                    ({row.solChangePercent >= 0 ? '+' : ''}{row.solChangePercent.toFixed(2)}%)
                                  </span>
                                </td>
                                <td className={`py-3 px-4 text-right font-semibold ${
                                  row.usdcChange >= 0 ? 'text-green-400' : 'text-red-400'
                                }`}>
                                  {row.usdcChange >= 0 ? '+' : ''}${row.usdcChange.toFixed(2)}
                                  <br />
                                  <span className="text-xs text-gray-400">
                                    ({row.usdcChangePercent >= 0 ? '+' : ''}{row.usdcChangePercent.toFixed(2)}%)
                                  </span>
                                </td>
                                <td className="py-3 px-4 text-right text-white">
                                  {row.newSolAmount.toFixed(4)} SOL
                                </td>
                                <td className="py-3 px-4 text-right text-white">
                                  ${row.newUsdcAmount.toFixed(2)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )
              })()}
            </div>
          )}
          
          <div className="mt-3 text-xs text-gray-500">
            💡 <strong>Размер ребалансировки</strong> показывает, сколько SOL и USDC перераспределится 
            при движении цены на один tick spacing. Это зависит от вашей liquidity (L) и текущего распределения токенов.
          </div>
        </div>
      </div>

      {/* Поля ввода */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Количество SOL
          </label>
          <input
            type="number"
            value={solAmount}
            onChange={(e) => setSolAmount(e.target.value)}
            placeholder="e.g. 11.57"
            className="w-full px-4 py-2 bg-slate-800 text-white rounded-lg border border-slate-700 focus:border-purple-500 focus:outline-none"
            step="0.0001"
            min="0"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Количество USDC
          </label>
          <input
            type="number"
            value={usdcAmount}
            onChange={(e) => setUsdcAmount(e.target.value)}
            placeholder="e.g. 2000"
            className="w-full px-4 py-2 bg-slate-800 text-white rounded-lg border border-slate-700 focus:border-purple-500 focus:outline-none"
            step="0.01"
            min="0"
          />
        </div>
      </div>

      {/* Информация о позиции */}
      {position && (
        <div className="mb-6 p-4 bg-slate-900/50 rounded-lg">
          <h3 className="text-lg font-semibold text-white mb-4">Параметры позиции</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <div className="text-gray-400 mb-1">Диапазон цены</div>
              <div className="text-white font-semibold">
                ${position.priceLower.toFixed(2)} - ${position.priceUpper.toFixed(2)}
              </div>
            </div>
            <div>
              <div className="text-gray-400 mb-1">Liquidity (L)</div>
              <div className="text-white font-semibold">
                {position.liquidity.toFixed(2)}
              </div>
            </div>
            <div>
              <div className="text-gray-400 mb-1">Текущее распределение</div>
              <div className="text-white font-semibold">
                {position.amountA.toFixed(4)} SOL + {position.amountB.toFixed(2)} USDC
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Настройки симуляции */}
      <div className="mb-6 p-4 bg-slate-900/50 rounded-lg">
        <h3 className="text-lg font-semibold text-white mb-4">Настройки симуляции</h3>
        
        {/* Переключатель режима симуляции */}
        <div className="mb-4 p-3 bg-slate-800/50 rounded-lg">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={useTickSpacing}
              onChange={(e) => setUseTickSpacing(e.target.checked)}
              className="w-5 h-5 text-purple-600 rounded focus:ring-purple-500"
            />
            <div>
              <div className="text-sm font-medium text-white">
                Использовать реальный Tick Spacing (CLMM)
              </div>
              <div className="text-xs text-gray-400">
                Симуляция с дискретными уровнями цены, как в реальном пуле
              </div>
            </div>
          </label>
        </div>

        {useTickSpacing ? (
          /* Режим с Tick Spacing */
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Падение цены (%)
              </label>
              <input
                type="number"
                value={simulationDropPercent}
                onChange={(e) => {
                  const value = parseFloat(e.target.value)
                  if (!isNaN(value) && value >= 0 && value <= 100) {
                    setSimulationDropPercent(value)
                  }
                }}
                className="w-full px-4 py-2 bg-slate-800 text-white rounded-lg border border-slate-700 focus:border-purple-500 focus:outline-none"
                step="1"
                min="0"
                max="100"
              />
              <div className="text-xs text-gray-400 mt-1">
                Цена упадет с ${currentPrice.toFixed(2)} до ${(currentPrice * (1 - simulationDropPercent / 100)).toFixed(2)} 
                (на {simulationDropPercent}%)
              </div>
            </div>
            <button
              onClick={handleSimulate}
              disabled={!position}
              className="w-full px-6 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors"
            >
              Смоделировать падение на {simulationDropPercent}% с Tick Spacing
            </button>
          </div>
        ) : (
          /* Обычный режим */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Диапазон от текущей цены (±$)
              </label>
              <input
                type="number"
                value={priceRange}
                onChange={(e) => {
                  const value = parseFloat(e.target.value)
                  if (!isNaN(value) && value > 0) {
                    setPriceRange(value)
                  }
                }}
                className="w-full px-4 py-2 bg-slate-800 text-white rounded-lg border border-slate-700 focus:border-purple-500 focus:outline-none"
                step="1"
                min="1"
              />
              <div className="text-xs text-gray-400 mt-1">
                Диапазон: ${priceMin.toFixed(2)} - ${priceMax.toFixed(2)}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Шаг цены ($)
              </label>
              <input
                type="number"
                value={priceStep}
                onChange={(e) => setPriceStep(e.target.value)}
                placeholder="e.g. 1"
                className="w-full px-4 py-2 bg-slate-800 text-white rounded-lg border border-slate-700 focus:border-purple-500 focus:outline-none"
                step="0.1"
                min="0.1"
              />
            </div>
          </div>
        )}
        
        {!useTickSpacing && (
          <button
            onClick={handleSimulate}
            disabled={!position}
            className="w-full px-6 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors"
          >
            Запустить симуляцию
          </button>
        )}
      </div>

      {/* График */}
      {simulationSteps.length > 0 && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-white mb-4">
            График изменения SOL в пуле при изменении цены
          </h3>
          <div className="bg-slate-900/50 rounded-lg p-4">
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={simulationSteps}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis
                  dataKey="price"
                  stroke="#9CA3AF"
                  type="number"
                  scale="linear"
                  label={{ value: 'Цена SOL (USDC)', position: 'insideBottom', offset: -5, style: { fill: '#9CA3AF' } }}
                />
                <YAxis
                  stroke="#9CA3AF"
                  label={{ value: 'Количество SOL', angle: -90, position: 'insideLeft', style: { fill: '#9CA3AF' } }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1E293B',
                    border: '1px solid #475569',
                    borderRadius: '8px',
                    color: '#F3F4F6',
                  }}
                  formatter={(value: any) => [`${Number(value).toFixed(4)} SOL`, 'SOL']}
                  labelFormatter={(label) => `Цена: $${Number(label).toFixed(2)}`}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="solAmount"
                  stroke="#8B5CF6"
                  strokeWidth={2}
                  name="SOL в позиции"
                  dot={{ r: 3, fill: '#8B5CF6' }}
                  activeDot={{ r: 5 }}
                />
                {/* Вертикальная линия для текущей цены */}
                {position && (
                  <Line
                    type="monotone"
                    dataKey={() => 0}
                    stroke="#10B981"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    name={`Текущая цена: $${position.currentPrice.toFixed(2)}`}
                    dot={false}
                    connectNulls
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
            {position && (
              <div className="mt-4 flex gap-4 text-sm text-gray-400">
                <div>
                  <span className="text-red-400">↓</span> Нижняя граница: ${position.priceLower.toFixed(2)}
                </div>
                <div>
                  <span className="text-green-400">→</span> Текущая цена: ${position.currentPrice.toFixed(2)}
                </div>
                <div>
                  <span className="text-red-400">↑</span> Верхняя граница: ${position.priceUpper.toFixed(2)}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Таблица с деталями */}
      {simulationSteps.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-white mb-4">
            Детали по каждому уровню цены
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700">
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Цена ($)</th>
                  <th className="text-right py-3 px-4 text-gray-400 font-medium">SOL</th>
                  <th className="text-right py-3 px-4 text-gray-400 font-medium">USDC</th>
                  <th className="text-right py-3 px-4 text-gray-400 font-medium">Общая стоимость (USD)</th>
                </tr>
              </thead>
              <tbody>
                {simulationSteps.map((step, index) => (
                  <tr
                    key={index}
                    className={`border-b border-slate-700/50 ${
                      Math.abs(step.price - currentPrice) < parseFloat(priceStep || '1') / 2
                        ? 'bg-purple-900/20'
                        : ''
                    }`}
                  >
                    <td className="py-3 px-4 text-gray-300 font-mono">
                      ${step.price.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-right text-white">
                      {step.solAmount.toFixed(4)} SOL
                    </td>
                    <td className="py-3 px-4 text-right text-white">
                      {formatCurrency(step.usdcAmount)}
                    </td>
                    <td className="py-3 px-4 text-right text-white font-semibold">
                      {formatCurrency(step.totalValueUSD)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
