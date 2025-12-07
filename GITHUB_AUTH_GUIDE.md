# 🔐 Руководство по аутентификации в GitHub

## 🎯 Быстрый способ отправить код

Проект уже готов к отправке. Вам нужно только выполнить одну команду:

```bash
cd /Users/nikitavohmin/raydium-pool-dashboard
git push -u origin main
```

## 🔑 Варианты аутентификации

### Вариант 1: Personal Access Token (рекомендуется)

1. **Создайте токен:**
   - Перейдите: https://github.com/settings/tokens
   - Нажмите "Generate new token" → "Generate new token (classic)"
   - Название: `raydium-pool-dashboard`
   - Выберите scope: ✅ `repo` (полный доступ)
   - Нажмите "Generate token"
   - **Скопируйте токен** (показывается только один раз!)

2. **Используйте токен:**
   ```bash
   git push -u origin main
   # Username: dinozords
   # Password: [вставьте ваш токен]
   ```

3. **Сохранить токен (опционально):**
   ```bash
   # Для macOS (сохранит в Keychain):
   git config --global credential.helper osxkeychain
   ```

### Вариант 2: SSH ключ

1. **Проверьте, есть ли SSH ключ:**
   ```bash
   ls -la ~/.ssh
   ```

2. **Если нет ключа, создайте:**
   ```bash
   ssh-keygen -t ed25519 -C "your_email@example.com"
   # Нажмите Enter для всех вопросов
   ```

3. **Добавьте ключ в GitHub:**
   ```bash
   # Скопируйте публичный ключ:
   cat ~/.ssh/id_ed25519.pub
   ```
   - Перейдите: https://github.com/settings/keys
   - Нажмите "New SSH key"
   - Вставьте скопированный ключ
   - Сохраните

4. **Измените remote на SSH:**
   ```bash
   cd /Users/nikitavohmin/raydium-pool-dashboard
   git remote set-url origin git@github.com:dinozords/raydium-pool-dashboard.git
   git push -u origin main
   ```

### Вариант 3: GitHub CLI

Если установлен GitHub CLI:

```bash
# Авторизация:
gh auth login

# Отправка:
cd /Users/nikitavohmin/raydium-pool-dashboard
git push -u origin main
```

## ✅ Проверка готовности

```bash
cd /Users/nikitavohmin/raydium-pool-dashboard

# Проверить статус:
git status

# Проверить коммиты:
git log --oneline

# Проверить remote:
git remote -v
```

## 🚀 Готовый скрипт

Или просто запустите:

```bash
bash push-to-github.sh
```

## 📝 Что уже сделано

- ✅ Git репозиторий инициализирован
- ✅ Все файлы добавлены
- ✅ Коммит создан
- ✅ Remote настроен: `https://github.com/dinozords/raydium-pool-dashboard.git`
- ✅ Ветка: `main`

**Осталось только:** выполнить `git push` с аутентификацией!
