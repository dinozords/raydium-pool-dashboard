# ✅ Рабочий HTTP запрос для пула Raydium

## Pool ID: `3nMFwZXwY1s1M5s8vYAHqd4wGs4iSxXE4LRoUMMYqEgF`

### 🎯 Основной рабочий запрос:

```bash
curl "https://api.raydium.io/v2/main/info?poolId=3nMFwZXwY1s1M5s8vYAHqd4wGs4iSxXE4LRoUMMYqEgF"
```

### 📊 Результат запроса:

```json
{
  "tvl": 2029206308.30,           // Liquidity (Total Value Locked)
  "volume24h": 713397127.09,      // Volume 24H
  "totalvolume": 1165265947412.11 // Общий объем за все время
}
```

### 📝 Форматированный вывод:

- **Liquidity (TVL):** $2,029,206,308.30
- **Volume 24H:** $713,397,127.09
- **Total Volume:** $1,165,265,947,412.11

### ⚠️ Примечание:

Данный эндпоинт не возвращает `fees24h` и `apr24h` напрямую. Для получения этих данных нужно:

1. **Рассчитать APR самостоятельно:**
   ```javascript
   // APR = (Fees 24H / TVL) * 365 * 100
   const apr24h = (fees24h / tvl) * 365 * 100;
   ```

2. **Использовать другие эндпоинты** (если доступны):
   - `https://api.raydium.io/v2/main/poolStats` (может не работать для CLMM пулов)
   - Прямое чтение из блокчейна через RPC

### 🔧 JavaScript пример:

```javascript
const poolId = '3nMFwZXwY1s1M5s8vYAHqd4wGs4iSxXE4LRoUMMYqEgF';

async function getPoolData() {
  try {
    const response = await fetch(
      `https://api.raydium.io/v2/main/info?poolId=${poolId}`
    );
    
    const data = await response.json();
    
    return {
      liquidity: data.tvl,
      volume24h: data.volume24h,
      // fees24h и apr24h нужно получать из других источников
    };
  } catch (error) {
    console.error('Ошибка:', error);
    return null;
  }
}

// Использование
getPoolData().then(result => {
  console.log('Liquidity:', result.liquidity);
  console.log('Volume 24H:', result.volume24h);
});
```

### 🌐 Прямой запрос в браузере:

Откройте в браузере:
```
https://api.raydium.io/v2/main/info?poolId=3nMFwZXwY1s1M5s8vYAHqd4wGs4iSxXE4LRoUMMYqEgF
```

### 📌 Альтернативные методы получения Fees и APR:

1. **Через Raydium SDK:**
   ```bash
   npm install @raydium-io/raydium-sdk
   ```

2. **Через Solana RPC:**
   - Читать данные напрямую из блокчейна
   - Парсить структуру пула

3. **Через агрегаторы:**
   - Jupiter API
   - Birdeye API
   - Helius API
