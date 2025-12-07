# 📊 Raydium Pool Dashboard

Интерактивный дашборд для анализа позиций в Concentrated Liquidity Market Maker (CLMM) пулах Raydium на Solana.

## 🚀 Быстрый старт

```bash
npm install
npm run dev
```

Откройте http://localhost:3000 в браузере.

## 📖 Документация

Подробное руководство: [DASHBOARD_GUIDE.md](./DASHBOARD_GUIDE.md)

## 🎯 Основные возможности

- ✅ Загрузка данных пула из Raydium API
- ✅ Моделирование позиции (SOL/USDC)
- ✅ Расчет ребалансировки по формулам CLMM
- ✅ Визуализация изменения SOL при изменении цены
- ✅ Таблица ребалансировки для различных процентных изменений
- ✅ Информация о Tick Spacing и минимальном шаге цены
- ✅ Сравнение с официальным UI Raydium

## 📐 Формулы CLMM

Используются точные формулы из смарт-контракта Raydium:

```
amountA = L × (1/√p - 1/√pH)
amountB = L × (√p - √pL)
```

Где L — liquidity, p — цена, pL/pH — границы диапазона.

## 🔧 Технологии

- React + TypeScript + Vite
- Tailwind CSS
- Recharts (графики)
- Axios (HTTP запросы)
- @solana/web3.js (Solana RPC)

---

# 📊 Raydium Pool Dashboard

Интерактивный дашборд для анализа позиций в Concentrated Liquidity Market Maker (CLMM) пулах Raydium на Solana.

## 🚀 Быстрый старт

```bash
npm install
npm run dev
```

Откройте http://localhost:3000 в браузере.

## 📖 Документация

- **[DASHBOARD_GUIDE.md](./DASHBOARD_GUIDE.md)** - Полное руководство по использованию дашборда
- **[HEDGING_FORMULA.md](./HEDGING_FORMULA.md)** - Формулы для программирования стратегии хеджирования
- **[TICK_SPACING_EXPLANATION.md](./TICK_SPACING_EXPLANATION.md)** - Объяснение Tick Spacing в CLMM

## 🎯 Основные возможности

- ✅ Загрузка данных пула из Raydium API
- ✅ Моделирование позиции (SOL/USDC)
- ✅ Расчет ребалансировки по формулам CLMM
- ✅ Визуализация изменения SOL при изменении цены
- ✅ Таблица ребалансировки для различных процентных изменений (до 20%)
- ✅ Стратегия хеджирования с уровнями наращивания/сокращения шорта
- ✅ Информация о Tick Spacing и минимальном шаге цены
- ✅ Сравнение с официальным UI Raydium

## 📐 Формулы CLMM

Используются точные формулы из смарт-контракта Raydium:

```
amountA = L × (1/√p - 1/√pH)
amountB = L × (√p - √pL)
```

Где L — liquidity, p — цена, pL/pH — границы диапазона.

## 🔧 Технологии

- React + TypeScript + Vite
- Tailwind CSS
- Recharts (графики)
- Axios (HTTP запросы)
- @solana/web3.js (Solana RPC)

---

# Raydium Pool Dashboard (Legacy)

Веб-приложение для анализа позиций в concentrated liquidity пулах Raydium на Solana.

## Возможности

- 📡 Получение данных пула через Raydium API
- 📊 Автоматический расчет Fees 24H и APR 24H по формулам
- 💰 Отображение метрик: Liquidity, Volume 24H, Fees 24H, APR 24H
- 🎨 Современный UI с Tailwind CSS

## Установка

```bash
npm install
```

## Запуск

```bash
# Development сервер
npm run dev

# Production сборка
npm run build
npm run preview
```

## Использование

1. Откройте приложение (по умолчанию http://localhost:3000)
2. Введите Pool ID или используйте значение по умолчанию
3. Нажмите "Загрузить пул"
4. Просмотрите данные из API и рассчитанные метрики

## Формулы расчетов

### Fees 24H
```
Fees 24H = Volume 24H × Tier Fee
```

### APR 24H
```
APR 24H = (Fees 24H / TVL) × 365 × 100
```

## API

Приложение использует:
- `GET https://api.raydium.io/v2/main/info?poolId={poolId}`

Возвращает:
- `tvl` - Total Value Locked (Liquidity)
- `volume24h` - Volume за 24 часа
- `totalvolume` - Общий объем

Рассчитывает:
- `fees24h` - Fees за 24 часа
- `apr24h` - APR за 24 часа

## Технологии

- React 18
- TypeScript
- Vite
- Tailwind CSS
- Axios
