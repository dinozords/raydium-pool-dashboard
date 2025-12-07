# ✅ Результат HTTP запроса для пула Raydium

## Pool ID: `3nMFwZXwY1s1M5s8vYAHqd4wGs4iSxXE4LRoUMMYqEgF`

### 📡 HTTP Запрос:

```http
GET https://api.raydium.io/v2/main/info?poolId=3nMFwZXwY1s1M5s8vYAHqd4wGs4iSxXE4LRoUMMYqEgF
```

### 📊 Полученные данные:

```json
{
  "tvl": 2029206308.30,
  "volume24h": 713397127.09,
  "totalvolume": 1165265947412.11
}
```

### 💰 Форматированные значения:

| Метрика | Значение |
|---------|----------|
| **Liquidity (TVL)** | $2,029,206,308.30 |
| **Volume 24H** | $713,397,127.09 |
| **Total Volume** | $1,165,265,947,412.11 |

### ⚠️ Отсутствующие данные:

Данный эндпоинт **не возвращает**:
- ❌ `fees24h` (Fees 24H)
- ❌ `apr24h` (APR 24H)

### 🔧 Как получить Fees и APR:

#### Вариант 1: Расчет APR из fees (если известны fees)

Если вы знаете fees24h, можно рассчитать APR:
```javascript
const apr24h = (fees24h / tvl) * 365 * 100;
```

#### Вариант 2: Использовать другие API

Попробуйте эти эндпоинты (могут не работать для всех пулов):
```bash
# Вариант A
curl "https://api.raydium.io/v2/main/poolStats?poolId=3nMFwZXwY1s1M5s8vYAHqd4wGs4iSxXE4LRoUMMYqEgF"

# Вариант B - через Jupiter
curl "https://quote-api.jup.ag/v6/quote?inputMint=SOL&outputMint=USDC&amount=1000000000"
```

#### Вариант 3: Прямое чтение из блокчейна

Используйте Solana RPC для чтения данных пула напрямую:
```javascript
// Через Helius RPC
const connection = new Connection('https://mainnet.helius-rpc.com/?api-key=YOUR_KEY');
const poolAccount = await connection.getAccountInfo(poolPubkey);
// Декодировать структуру пула и получить fees
```

### 📝 Готовый код для использования:

```javascript
const poolId = '3nMFwZXwY1s1M5s8vYAHqd4wGs4iSxXE4LRoUMMYqEgF';

async function getPoolData() {
  const response = await fetch(
    `https://api.raydium.io/v2/main/info?poolId=${poolId}`
  );
  const data = await response.json();
  
  return {
    liquidity: data.tvl,
    volume24h: data.volume24h,
    totalVolume: data.totalvolume
  };
}

// Использование
const result = await getPoolData();
console.log('Liquidity:', result.liquidity);
console.log('Volume 24H:', result.volume24h);
```

### 🎯 Итоговый результат:

✅ **Liquidity:** $2,029,206,308.30  
✅ **Volume 24H:** $713,397,127.09  
❌ **Fees 24H:** Требуется дополнительный запрос  
❌ **APR 24H:** Требуется расчет или дополнительный запрос  
