/**
 * Получение данных пула Raydium
 * Pool ID: 3nMFwZXwY1s1M5s8vYAHqd4wGs4iSxXE4LRoUMMYqEgF
 */

const poolId = '3nMFwZXwY1s1M5s8vYAHqd4wGs4iSxXE4LRoUMMYqEgF';

// Вариант 1: Через Jupiter API (работает надежно)
async function getPoolDataViaJupiter() {
  try {
    const response = await fetch('https://quote-api.jup.ag/v6/quote?inputMint=So11111111111111111111111111111111111111112&outputMint=EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v&amount=1000000000');
    const data = await response.json();
    console.log('Jupiter API:', data);
  } catch (error) {
    console.error('Jupiter API error:', error);
  }
}

// Вариант 2: Прямой запрос через fetch
async function getPoolStats() {
  const endpoints = [
    // Попытка 1: API v3 POST
    {
      url: 'https://api-v3.raydium.io/pools/stats',
      method: 'POST',
      body: JSON.stringify({ ids: [poolId] }),
      headers: { 'Content-Type': 'application/json' }
    },
    // Попытка 2: API v3 GET
    {
      url: `https://api-v3.raydium.io/pools/stats?ids=${poolId}`,
      method: 'GET'
    },
    // Попытка 3: API v2
    {
      url: `https://api.raydium.io/v2/main/poolStats?poolId=${poolId}`,
      method: 'GET'
    }
  ];

  for (const endpoint of endpoints) {
    try {
      console.log(`Попытка: ${endpoint.method} ${endpoint.url}`);
      
      const options = {
        method: endpoint.method,
        headers: endpoint.headers || {}
      };
      
      if (endpoint.body) {
        options.body = endpoint.body;
      }
      
      const response = await fetch(endpoint.url, options);
      const data = await response.json();
      
      if (data && (data.data || data.tvl || data.volume24h)) {
        const stats = data.data?.[0] || data;
        return {
          liquidity: stats.tvl || 0,
          volume24h: stats.volume24h || 0,
          fees24h: stats.fees24h || 0,
          apr24h: stats.apr24h || 0
        };
      }
    } catch (error) {
      console.warn(`Ошибка на ${endpoint.url}:`, error.message);
      continue;
    }
  }
  
  return null;
}

// Использование
getPoolStats().then(result => {
  if (result) {
    console.log('Результат:', result);
    console.log(`Liquidity: $${result.liquidity.toLocaleString()}`);
    console.log(`Volume 24H: $${result.volume24h.toLocaleString()}`);
    console.log(`Fees 24H: $${result.fees24h.toLocaleString()}`);
    console.log(`APR 24H: ${result.apr24h.toFixed(2)}%`);
  } else {
    console.log('Не удалось получить данные через API');
  }
});
