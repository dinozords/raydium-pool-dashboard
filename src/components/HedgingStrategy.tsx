import { PoolData } from '../types'
import { UserPosition } from '../types/position'
import { calculateHedgingStrategy } from '../lib/hedgingStrategy'

interface HedgingStrategyProps {
  position: UserPosition | null
  currentPrice: number
  poolData: PoolData
}

export default function HedgingStrategy({ position, currentPrice }: HedgingStrategyProps) {
  if (!position) return null

  const strategy = calculateHedgingStrategy(position, currentPrice, 0.15, 20.0)

  // Разделяем точки на падение и рост
  const downPoints = strategy.points.filter(p => p.priceChangePercent < 0)
  const upPoints = strategy.points.filter(p => p.priceChangePercent > 0)

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
      <h2 className="text-xl font-semibold text-white mb-6">
        🛡️ Стратегия хеджирования позиции
      </h2>

      {/* Начальная позиция */}
      <div className="mb-6 p-4 bg-blue-900/20 rounded-lg border border-blue-700/50">
        <div className="text-sm font-semibold text-blue-400 mb-2">Начальная позиция</div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <div className="text-gray-400 mb-1">SOL введено в пул</div>
            <div className="text-white font-semibold">{position.amountA.toFixed(4)} SOL</div>
            <div className="text-xs text-gray-500 mt-1">
              Исходное количество SOL
            </div>
          </div>
          <div>
            <div className="text-gray-400 mb-1">USDC введено в пул</div>
            <div className="text-white font-semibold">{position.amountB.toFixed(2)} USDC</div>
            <div className="text-xs text-gray-500 mt-1">
              Исходное количество USDC
            </div>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-blue-700/50">
          <div className="text-sm font-semibold text-red-400 mb-2">Начальный шорт для хеджирования</div>
          <div className="text-2xl font-bold text-red-400">-{strategy.initialShort.toFixed(4)} SOL</div>
          <div className="text-xs text-gray-400 mt-1">
            Открываем шорт на бирже на количество SOL, которое введено в пул
          </div>
        </div>
      </div>

      {/* Стратегия при падении цены (наращивание шорта) */}
      <div className="mb-6">
        <div className="text-lg font-semibold text-red-400 mb-4">
          📉 При падении цены: Наращивание шорта
        </div>
        <div className="text-sm text-gray-400 mb-3">
          Когда цена SOL падает, количество SOL в пуле увеличивается. 
          Нужно наращивать шорт, чтобы сохранить хедж.
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Изменение цены</th>
                <th className="text-right py-3 px-4 text-gray-400 font-medium">Новая цена</th>
                <th className="text-right py-3 px-4 text-gray-400 font-medium">SOL в пуле</th>
                <th className="text-right py-3 px-4 text-gray-400 font-medium">Изменение SOL</th>
                <th className="text-right py-3 px-4 text-gray-400 font-medium">Действие</th>
                <th className="text-right py-3 px-4 text-gray-400 font-medium">Новый шорт</th>
              </tr>
            </thead>
            <tbody>
              {downPoints.map((point, index) => (
                <tr
                  key={index}
                  className={`border-b border-slate-700/50 hover:bg-slate-800/50 ${
                    point.action === 'increase_short' ? 'bg-red-900/10' : ''
                  }`}
                >
                  <td className="py-3 px-4 text-gray-300 font-semibold">
                    {point.priceChangePercent.toFixed(2)}%
                  </td>
                  <td className="py-3 px-4 text-right text-white font-mono">
                    ${point.newPrice.toFixed(4)}
                  </td>
                  <td className="py-3 px-4 text-right text-white">
                    {point.solInPool.toFixed(4)} SOL
                  </td>
                  <td className={`py-3 px-4 text-right font-semibold ${
                    point.solChange > 0 ? 'text-green-400' : 'text-gray-400'
                  }`}>
                    {point.solChange > 0 ? '+' : ''}{point.solChange.toFixed(4)} SOL
                  </td>
                  <td className="py-3 px-4 text-right">
                    {point.action === 'increase_short' ? (
                      <span className="text-red-400 font-semibold">
                        ⬆️ Нарастить шорт
                        <br />
                        <span className="text-xs text-gray-400">
                          +{point.solChange.toFixed(4)} SOL
                        </span>
                      </span>
                    ) : (
                      <span className="text-gray-500">—</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right text-red-400 font-semibold">
                    -{point.shortAmount.toFixed(4)} SOL
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Стратегия при росте цены (закрытие шорта) */}
      <div>
        <div className="text-lg font-semibold text-green-400 mb-4">
          📈 При росте цены: Закрытие шорта
        </div>
        <div className="text-sm text-gray-400 mb-3">
          Когда цена SOL растет, количество SOL в пуле уменьшается. 
          Нужно закрывать часть шорта, чтобы сохранить хедж.
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Изменение цены</th>
                <th className="text-right py-3 px-4 text-gray-400 font-medium">Новая цена</th>
                <th className="text-right py-3 px-4 text-gray-400 font-medium">SOL в пуле</th>
                <th className="text-right py-3 px-4 text-gray-400 font-medium">Изменение SOL</th>
                <th className="text-right py-3 px-4 text-gray-400 font-medium">Действие</th>
                <th className="text-right py-3 px-4 text-gray-400 font-medium">Новый шорт</th>
              </tr>
            </thead>
            <tbody>
              {upPoints.map((point, index) => (
                <tr
                  key={index}
                  className={`border-b border-slate-700/50 hover:bg-slate-800/50 ${
                    point.action === 'close_short' ? 'bg-green-900/10' : ''
                  }`}
                >
                  <td className="py-3 px-4 text-gray-300 font-semibold">
                    +{point.priceChangePercent.toFixed(2)}%
                  </td>
                  <td className="py-3 px-4 text-right text-white font-mono">
                    ${point.newPrice.toFixed(4)}
                  </td>
                  <td className="py-3 px-4 text-right text-white">
                    {point.solInPool.toFixed(4)} SOL
                  </td>
                  <td className={`py-3 px-4 text-right font-semibold ${
                    point.solChange < 0 ? 'text-red-400' : 'text-gray-400'
                  }`}>
                    {point.solChange.toFixed(4)} SOL
                  </td>
                  <td className="py-3 px-4 text-right">
                    {point.action === 'close_short' ? (
                      <span className="text-green-400 font-semibold">
                        ⬇️ Закрыть шорт
                        <br />
                        <span className="text-xs text-gray-400">
                          {Math.abs(point.solChange).toFixed(4)} SOL
                        </span>
                      </span>
                    ) : (
                      <span className="text-gray-500">—</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right text-red-400 font-semibold">
                    -{point.shortAmount.toFixed(4)} SOL
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Объяснение стратегии */}
      <div className="mt-6 p-4 bg-slate-900/50 rounded-lg border border-slate-700">
        <div className="text-sm text-gray-300">
          <div className="font-semibold text-white mb-2">💡 Как работает хеджирование:</div>
          <ul className="list-disc list-inside space-y-1 text-xs">
            <li>
              <strong>Начальный шорт:</strong> Открываем шорт на количество SOL, которое находится в пуле при текущей цене
            </li>
            <li>
              <strong>При падении цены:</strong> SOL в пуле увеличивается → нужно нарастить шорт на разницу
            </li>
            <li>
              <strong>При росте цены:</strong> SOL в пуле уменьшается → нужно закрыть часть шорта на разницу
            </li>
            <li>
              <strong>Цель:</strong> Поддерживать шорт равным количеству SOL в пуле для полного хеджирования
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}
