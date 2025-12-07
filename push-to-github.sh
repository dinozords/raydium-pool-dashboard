#!/bin/bash

# Скрипт для отправки проекта в GitHub
# Запустите: bash push-to-github.sh

echo "🚀 Отправка проекта в GitHub..."

cd /Users/nikitavohmin/raydium-pool-dashboard

# Проверка статуса git
echo "📊 Проверка статуса..."
git status

# Проверка remote
echo "🔗 Проверка remote..."
git remote -v

# Попытка отправки
echo "📤 Отправка кода в GitHub..."
echo ""
echo "⚠️  Если потребуется аутентификация:"
echo "   - Username: dinozords"
echo "   - Password: Используйте Personal Access Token (не пароль)"
echo ""

git push -u origin main

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Код успешно отправлен в GitHub!"
    echo "🌐 Репозиторий: https://github.com/dinozords/raydium-pool-dashboard"
else
    echo ""
    echo "❌ Ошибка при отправке. Возможные причины:"
    echo "   1. Нужна аутентификация (токен или SSH ключ)"
    echo "   2. Репозиторий не существует на GitHub"
    echo ""
    echo "📖 См. инструкции в GITHUB_SETUP.md"
fi
