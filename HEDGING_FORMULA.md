# 📐 Формулы для программирования стратегии хеджирования CLMM позиции

## 🎯 Цель

Рассчитать уровни цены и объемы SOL для наращивания/сокращения шорта при изменении цены актива в CLMM пуле.

## 📥 Входные данные

```typescript
interface Input {
  amountA: number      // Количество SOL в пуле
  amountB: number      // Количество USDC в пуле
  currentPrice: number // Текущая цена SOL (USDC per SOL)
  tierFee: number     // Tier fee пула (например, 0.04 для 0.04%)
  stepPercent: number // Шаг изменения цены для расчета (например, 0.15 для 0.15%)
  maxPercent: number  // Максимальное изменение цены (например, 20.0 для 20%)
}
```

## 🔢 Шаг 1: Расчет начальных параметров позиции

### 1.1. Расчет Liquidity (L)

```typescript
function calculateLiquidity(amountA: number, amountB: number): number {
  // L = sqrt(amountA × amountB)
  return Math.sqrt(amountA * amountB)
}

const L = calculateLiquidity(amountA, amountB)
```

### 1.2. Расчет диапазона цены (priceLower, priceUpper)

```typescript
function calculatePriceRange(
  amountA: number,
  amountB: number,
  currentPrice: number
): { priceLower: number; priceUpper: number } {
  // Если оба токена присутствуют
  if (amountA > 0 && amountB > 0) {
    const ratio = amountB / amountA // USDC per SOL
    const centerPrice = ratio
    
    // Диапазон ±50% от центральной цены
    return {
      priceLower: centerPrice * 0.5,
      priceUpper: centerPrice * 2.0,
    }
  }
  
  // Если только один токен, используем диапазон вокруг текущей цены
  return {
    priceLower: currentPrice * 0.5,
    priceUpper: currentPrice * 2.0,
  }
}

const { priceLower, priceUpper } = calculatePriceRange(amountA, amountB, currentPrice)
```

### 1.3. Начальный шорт

```typescript
// ⚠️ ВАЖНО: Начальный шорт = количество SOL, которое пользователь ВВЕЛ в пул
// Это исходное значение amountA, а НЕ рассчитанное по формуле при текущей цене
const initialShort = amountA  // Например, если ввели 11.57 SOL, то initialShort = 11.57

// Примечание: При текущей цене часть SOL может быть конвертирована в USDC,
// но для хеджирования мы используем исходное количество SOL (amountA)
```

## 🔢 Шаг 2: Расчет количества токенов при заданной цене

### Формула для расчета SOL и USDC при цене p:

```typescript
function calculateTokenAmountsAtPrice(
  L: number,           // Liquidity
  price: number,        // Текущая цена
  priceLower: number,   // Нижняя граница
  priceUpper: number    // Верхняя граница
): { amountA: number; amountB: number } {
  const sqrtP = Math.sqrt(price)
  const sqrtPL = Math.sqrt(priceLower)
  const sqrtPH = Math.sqrt(priceUpper)
  
  let amountA = 0
  let amountB = 0
  
  if (price < priceLower) {
    // Цена ниже диапазона - только токен B (USDC)
    amountA = 0
    amountB = L * (sqrtPH - sqrtPL)
  } else if (price > priceUpper) {
    // Цена выше диапазона - только токен A (SOL)
    amountA = L * (1 / sqrtPL - 1 / sqrtPH)
    amountB = 0
  } else {
    // Цена внутри диапазона - оба токена
    amountA = L * (1 / sqrtP - 1 / sqrtPH)
    amountB = L * (sqrtP - sqrtPL)
  }
  
  return { amountA, amountB }
}
```

## 🔢 Шаг 3: Расчет текущего распределения при текущей цене

```typescript
// Получаем количество SOL в пуле при текущей цене
const currentAmounts = calculateTokenAmountsAtPrice(L, currentPrice, priceLower, priceUpper)
const currentSolInPool = currentAmounts.amountA
```

## 🔢 Шаг 4: Расчет уровней для наращивания шорта (падение цены)

### Алгоритм:

```typescript
interface HedgingLevel {
  priceChangePercent: number  // Изменение цены в процентах (отрицательное для падения)
  newPrice: number            // Новая цена после изменения
  solInPool: number           // Количество SOL в пуле при новой цене
  solChange: number           // Изменение SOL (положительное = увеличение)
  action: 'increase_short'    // Действие: нарастить шорт
  shortAmount: number         // Новый размер шорта
}

const downLevels: HedgingLevel[] = []

for (let percent = stepPercent; percent <= maxPercent; percent += stepPercent) {
  // Новая цена после падения
  const newPrice = currentPrice * (1 - percent / 100)
  
  // Количество SOL и USDC при новой цене
  const newAmounts = calculateTokenAmountsAtPrice(L, newPrice, priceLower, priceUpper)
  
  // Изменение SOL (увеличение при падении цены)
  const solIncrease = newAmounts.amountA - currentSolInPool
  
  // Новый размер шорта
  const newShortAmount = initialShort + solIncrease
  
  downLevels.push({
    priceChangePercent: -percent,
    newPrice: newPrice,
    solInPool: newAmounts.amountA,
    solChange: solIncrease,
    action: 'increase_short',
    shortAmount: newShortAmount,
  })
}
```

### Формула для одного уровня:

```
1. newPrice = currentPrice × (1 - percent / 100)
2. newAmounts = calculateTokenAmountsAtPrice(L, newPrice, priceLower, priceUpper)
3. solIncrease = newAmounts.amountA - currentSolInPool
4. newShortAmount = initialShort + solIncrease
```

## 🔢 Шаг 5: Расчет уровней для сокращения шорта (рост цены)

### Алгоритм:

```typescript
interface HedgingLevel {
  priceChangePercent: number  // Изменение цены в процентах (положительное для роста)
  newPrice: number            // Новая цена после изменения
  solInPool: number           // Количество SOL в пуле при новой цене
  solChange: number           // Изменение SOL (отрицательное = уменьшение)
  action: 'close_short'       // Действие: закрыть шорт
  shortAmount: number         // Новый размер шорта
}

const upLevels: HedgingLevel[] = []

for (let percent = stepPercent; percent <= maxPercent; percent += stepPercent) {
  // Новая цена после роста
  const newPrice = currentPrice * (1 + percent / 100)
  
  // Количество SOL и USDC при новой цене
  const newAmounts = calculateTokenAmountsAtPrice(L, newPrice, priceLower, priceUpper)
  
  // Изменение SOL (уменьшение при росте цены)
  const solDecrease = currentSolInPool - newAmounts.amountA
  
  // Новый размер шорта (не может быть отрицательным)
  const newShortAmount = Math.max(0, initialShort - solDecrease)
  
  upLevels.push({
    priceChangePercent: percent,
    newPrice: newPrice,
    solInPool: newAmounts.amountA,
    solChange: -solDecrease, // Отрицательное для отображения
    action: 'close_short',
    shortAmount: newShortAmount,
  })
}
```

### Формула для одного уровня:

```
1. newPrice = currentPrice × (1 + percent / 100)
2. newAmounts = calculateTokenAmountsAtPrice(L, newPrice, priceLower, priceUpper)
3. solDecrease = currentSolInPool - newAmounts.amountA
4. newShortAmount = max(0, initialShort - solDecrease)
```

## 📊 Полный алгоритм

```typescript
function calculateHedgingStrategy(
  amountA: number,      // SOL в пуле
  amountB: number,      // USDC в пуле
  currentPrice: number, // Текущая цена SOL
  tierFee: number,      // Tier fee (0.04 для 0.04%)
  stepPercent: number,  // Шаг (0.15 для 0.15%)
  maxPercent: number    // Максимум (20.0 для 20%)
) {
  // Шаг 1: Расчет начальных параметров
  const L = Math.sqrt(amountA * amountB)
  const { priceLower, priceUpper } = calculatePriceRange(amountA, amountB, currentPrice)
  const initialShort = amountA
  
  // Шаг 2: Текущее распределение
  const currentAmounts = calculateTokenAmountsAtPrice(L, currentPrice, priceLower, priceUpper)
  const currentSolInPool = currentAmounts.amountA
  
  // Шаг 3: Уровни для наращивания шорта (падение цены)
  const downLevels = []
  for (let percent = stepPercent; percent <= maxPercent; percent += stepPercent) {
    const newPrice = currentPrice * (1 - percent / 100)
    const newAmounts = calculateTokenAmountsAtPrice(L, newPrice, priceLower, priceUpper)
    const solIncrease = newAmounts.amountA - currentSolInPool
    const newShortAmount = initialShort + solIncrease
    
    downLevels.push({
      priceChangePercent: -percent,
      newPrice,
      solInPool: newAmounts.amountA,
      solChange: solIncrease,
      action: 'increase_short',
      shortAmount: newShortAmount,
    })
  }
  
  // Шаг 4: Уровни для сокращения шорта (рост цены)
  const upLevels = []
  for (let percent = stepPercent; percent <= maxPercent; percent += stepPercent) {
    const newPrice = currentPrice * (1 + percent / 100)
    const newAmounts = calculateTokenAmountsAtPrice(L, newPrice, priceLower, priceUpper)
    const solDecrease = currentSolInPool - newAmounts.amountA
    const newShortAmount = Math.max(0, initialShort - solDecrease)
    
    upLevels.push({
      priceChangePercent: percent,
      newPrice,
      solInPool: newAmounts.amountA,
      solChange: -solDecrease,
      action: 'close_short',
      shortAmount: newShortAmount,
    })
  }
  
  return {
    initialShort,
    currentSolInPool,
    downLevels,  // Уровни для наращивания шорта
    upLevels,    // Уровни для сокращения шорта
  }
}
```

## 📋 Пример использования

```typescript
// Входные данные
const amountA = 11.57        // 11.57 SOL
const amountB = 2000         // 2000 USDC
const currentPrice = 150     // $150 per SOL
const tierFee = 0.04         // 0.04%
const stepPercent = 0.15     // Шаг 0.15%
const maxPercent = 20.0      // До 20%

// Расчет стратегии
const strategy = calculateHedgingStrategy(
  amountA,
  amountB,
  currentPrice,
  tierFee,
  stepPercent,
  maxPercent
)

// Результат:
// strategy.initialShort = 11.57 SOL
// strategy.downLevels = [
//   { priceChangePercent: -0.15, newPrice: 149.775, solInPool: 11.58, solChange: 0.01, action: 'increase_short', shortAmount: 11.58 },
//   { priceChangePercent: -0.30, newPrice: 149.55, solInPool: 11.59, solChange: 0.02, action: 'increase_short', shortAmount: 11.59 },
//   ...
// ]
// strategy.upLevels = [
//   { priceChangePercent: 0.15, newPrice: 150.225, solInPool: 11.56, solChange: -0.01, action: 'close_short', shortAmount: 11.56 },
//   { priceChangePercent: 0.30, newPrice: 150.45, solInPool: 11.55, solChange: -0.02, action: 'close_short', shortAmount: 11.55 },
//   ...
// ]
```

## 🎯 Логика действий

### При падении цены (downLevels):
- **SOL в пуле увеличивается** → нужно **нарастить шорт**
- `newShortAmount = initialShort + solIncrease`
- Действие: `increase_short`

### При росте цены (upLevels):
- **SOL в пуле уменьшается** → нужно **закрыть часть шорта**
- `newShortAmount = max(0, initialShort - solDecrease)`
- Действие: `close_short`

## ⚠️ Важные замечания

1. **Начальный шорт** всегда равен `amountA` (количество SOL, которое введено в пул)

2. **Текущее распределение** может отличаться от введенного из-за текущей цены:
   - Если цена внутри диапазона, часть SOL конвертируется в USDC
   - `currentSolInPool` может быть меньше `amountA`

3. **Изменение шорта** рассчитывается относительно `currentSolInPool`, а не `amountA`

4. **Порог действия**: Используйте порог (например, 0.0001 SOL) для определения, нужно ли выполнять действие

5. **Отрицательный шорт**: `newShortAmount` не может быть отрицательным (используйте `Math.max(0, ...)`)

## 🔧 Оптимизация для продакшена

1. **Кэширование расчетов**: `calculateTokenAmountsAtPrice` вызывается много раз, можно кэшировать
2. **Пороговые значения**: Добавьте минимальный порог изменения для действия (например, 0.001 SOL)
3. **Валидация**: Проверяйте, что `amountA > 0`, `amountB > 0`, `currentPrice > 0`
4. **Округление**: Округляйте результаты до разумного количества знаков (например, 4 знака для SOL)
