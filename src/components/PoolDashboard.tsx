import { useState } from 'react'
import { PoolData } from '../types'
import { UserPosition } from '../types/position'
import PoolMetrics from './PoolMetrics'
import DataSourceInfo from './DataSourceInfo'
import DataComparison from './DataComparison'
import RawDataDisplay from './RawDataDisplay'
import PositionSimulator from './PositionSimulator'
import HedgingStrategy from './HedgingStrategy'

interface PoolDashboardProps {
  poolData: PoolData
}

export default function PoolDashboard({ poolData }: PoolDashboardProps) {
  const [position, setPosition] = useState<UserPosition | null>(null)
  const [currentPrice, setCurrentPrice] = useState<number>(150)

  return (
    <div className="space-y-6">
      {/* Основные метрики */}
      <PoolMetrics poolData={poolData} />

      {/* Моделирование позиции */}
      <PositionSimulator 
        poolData={poolData} 
        onPositionChange={setPosition}
        onPriceChange={setCurrentPrice}
      />

      {/* Стратегия хеджирования */}
      {position && (
        <HedgingStrategy 
          position={position}
          currentPrice={currentPrice}
          poolData={poolData}
        />
      )}

      {/* Сырые данные из API */}
      <RawDataDisplay poolData={poolData} />

      {/* Сравнение с официальным UI */}
      <DataComparison poolData={poolData} />

      {/* Информация об источнике данных */}
      <DataSourceInfo poolData={poolData} />
    </div>
  )
}
