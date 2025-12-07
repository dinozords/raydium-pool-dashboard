#!/bin/bash

# Простой скрипт для получения данных пула Raydium
# Pool ID: 3nMFwZXwY1s1M5s8vYAHqd4wGs4iSxXE4LRoUMMYqEgF

POOL_ID="3nMFwZXwY1s1M5s8vYAHqd4wGs4iSxXE4LRoUMMYqEgF"

echo "=== Попытка 1: API v3 POST ==="
curl -X POST "https://api-v3.raydium.io/pools/stats" \
  -H "Content-Type: application/json" \
  -d "{\"ids\": [\"$POOL_ID\"]}" \
  2>/dev/null | jq '.'

echo -e "\n=== Попытка 2: API v3 GET ==="
curl "https://api-v3.raydium.io/pools/stats?ids=$POOL_ID" \
  2>/dev/null | jq '.'

echo -e "\n=== Попытка 3: API v2 ==="
curl "https://api.raydium.io/v2/main/poolStats?poolId=$POOL_ID" \
  2>/dev/null | jq '.'

echo -e "\n=== Попытка 4: Прямой запрос пула ==="
curl "https://api-v3.raydium.io/pool/$POOL_ID" \
  2>/dev/null | jq '.'
