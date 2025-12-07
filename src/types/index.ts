export interface PoolData {
  poolId: string
  // Данные из API
  tvl?: number
  volume24h?: number
  totalVolume?: number
  // Рассчитанные данные
  fees24h?: number
  apr24h?: number
  tierFee: number
  // Метаданные
  dataSource: 'api' | 'calculated'
}

export interface PoolApiResponse {
  tvl: number
  volume24h: number
  totalvolume: number
}
