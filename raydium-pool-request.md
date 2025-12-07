# HTTP запросы для получения данных пула Raydium

## Pool ID: `3nMFwZXwY1s1M5s8vYAHqd4wGs4iSxXE4LRoUMMYqEgF`

### ⚠️ Важно: Raydium API v3 может требовать POST запросы или иметь другую структуру

### 1. Получение статистики пула (Volume 24H, Fees 24H, APR 24H, TVL)

**Вариант 1: POST запрос (рекомендуется)**
```http
POST https://api-v3.raydium.io/pools/stats
Content-Type: application/json

{
  "ids": ["3nMFwZXwY1s1M5s8vYAHqd4wGs4iSxXE4LRoUMMYqEgF"]
}
```

**cURL:**
```bash
curl -X POST "https://api-v3.raydium.io/pools/stats" \
  -H "Content-Type: application/json" \
  -d '{"ids": ["3nMFwZXwY1s1M5s8vYAHqd4wGs4iSxXE4LRoUMMYqEgF"]}'
```

**Вариант 2: GET запрос с параметрами**
```http
GET https://api-v3.raydium.io/pools/stats?ids=3nMFwZXwY1s1M5s8vYAHqd4wGs4iSxXE4LRoUMMYqEgF
```

**Вариант 3: Через Raydium GraphQL (если доступен)**
```http
POST https://api-v3.raydium.io/graphql
Content-Type: application/json

{
  "query": "query GetPoolStats($poolId: String!) { pool(id: $poolId) { id tvl volume24h fees24h apr24h } }",
  "variables": { "poolId": "3nMFwZXwY1s1M5s8vYAHqd4wGs4iSxXE4LRoUMMYqEgF" }
}
```

### 3. Комбинированный запрос (JavaScript/TypeScript)

```javascript
const poolId = '3nMFwZXwY1s1M5s8vYAHqd4wGs4iSxXE4LRoUMMYqEgF';

// Получаем статистику через POST
async function getPoolStats(poolId) {
  try {
    // Попытка 1: POST запрос
    const response = await fetch('https://api-v3.raydium.io/pools/stats', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ids: [poolId]
      })
    });
    
    const data = await response.json();
    const stats = data.data?.[0] || data?.[0];
    
    if (stats) {
      return {
        liquidity: stats.tvl || 0,           // Total Value Locked (TVL)
        volume24h: stats.volume24h || 0,    // Volume за 24 часа
        fees24h: stats.fees24h || 0,        // Fees за 24 часа
        apr24h: stats.apr24h || 0,          // APR за 24 часа
      };
    }
  } catch (error) {
    console.error('Ошибка получения статистики:', error);
  }
  
  return null;
}

// Использование
const result = await getPoolStats(poolId);
console.log(result);
```

### 4. Python запрос

```python
import requests
import json

pool_id = "3nMFwZXwY1s1M5s8vYAHqd4wGs4iSxXE4LRoUMMYqEgF"

# Получаем статистику через POST
def get_pool_stats(pool_id):
    try:
        # Попытка 1: POST запрос
        response = requests.post(
            "https://api-v3.raydium.io/pools/stats",
            headers={"Content-Type": "application/json"},
            json={"ids": [pool_id]},
            timeout=10
        )
        
        data = response.json()
        stats = data.get("data", [{}])[0] if "data" in data else data[0] if isinstance(data, list) else {}
        
        return {
            "liquidity": stats.get("tvl", 0),
            "volume24h": stats.get("volume24h", 0),
            "fees24h": stats.get("fees24h", 0),
            "apr24h": stats.get("apr24h", 0),
        }
    except Exception as e:
        print(f"Ошибка: {e}")
        return None

# Использование
result = get_pool_stats(pool_id)
print(result)
```

### 5. Прямой запрос через браузер

Откройте в браузере:
```
https://api-v3.raydium.io/pools/stats?ids=3nMFwZXwY1s1M5s8vYAHqd4wGs4iSxXE4LRoUMMYqEgF
```

### Ожидаемый формат ответа:

```json
{
  "data": [
    {
      "id": "3nMFwZXwY1s1M5s8vYAHqd4wGs4iSxXE4LRoUMMYqEgF",
      "tvl": 12692715.48,        // Liquidity (Total Value Locked)
      "volume24h": 10683984.21,   // Volume 24H
      "fees24h": 4273.59,         // Fees 24H
      "apr24h": 12.34             // APR 24H (%)
    }
  ]
}
```

### ⚠️ Примечание о CORS

Если вы делаете запрос из браузера, может возникнуть CORS ошибка. В этом случае:

1. **Используйте прокси** (для разработки):
   ```javascript
   // В Vite/Webpack добавьте прокси в конфиг
   // Или используйте расширение браузера для обхода CORS
   ```

2. **Делайте запрос с сервера** (для production):
   ```javascript
   // Создайте backend endpoint, который делает запрос к Raydium API
   ```

3. **Используйте готовые библиотеки**:
   ```bash
   npm install @raydium-io/raydium-sdk
   ```

### Альтернативные эндпоинты (если основной не работает):

1. **API v2 (старый):**
   ```bash
   curl "https://api.raydium.io/v2/main/poolStats?poolId=3nMFwZXwY1s1M5s8vYAHqd4wGs4iSxXE4LRoUMMYqEgF"
   ```

2. **Через Helius RPC (прямое чтение из блокчейна):**
   ```bash
   curl -X POST "https://mainnet.helius-rpc.com/?api-key=YOUR_API_KEY" \
     -H "Content-Type: application/json" \
     -d '{
       "jsonrpc": "2.0",
       "id": 1,
       "method": "getAccountInfo",
       "params": [
         "3nMFwZXwY1s1M5s8vYAHqd4wGs4iSxXE4LRoUMMYqEgF",
         {"encoding": "base64"}
       ]
     }'
   ```

3. **Документация API:**
   - https://api-v3.raydium.io/docs/
   - https://docs.raydium.io/raydium/protocol/developers/api

### Примечания:

- Если возникает CORS ошибка в браузере, используйте прокси или делайте запрос с сервера
- Данные обновляются в реальном времени
- Все значения в USD
- APR рассчитывается на основе fees24h / tvl * 365 * 100
