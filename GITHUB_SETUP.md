# 🚀 Инструкция по отправке проекта в GitHub

## Текущий статус

✅ Git репозиторий инициализирован
✅ Все файлы добавлены в коммит
✅ Remote настроен на: `https://github.com/dinozords/raydium-pool-dashboard.git`

## 📤 Отправка кода в GitHub

### Вариант 1: Через HTTPS (требует токен доступа)

```bash
cd /Users/nikitavohmin/raydium-pool-dashboard

# Если еще не настроен remote:
git remote add origin https://github.com/dinozords/raydium-pool-dashboard.git

# Отправка кода:
git push -u origin main
```

При запросе учетных данных:
- **Username:** `dinozords`
- **Password:** Используйте Personal Access Token (не пароль от GitHub)

### Вариант 2: Через SSH (если настроен SSH ключ)

```bash
cd /Users/nikitavohmin/raydium-pool-dashboard

# Изменить remote на SSH:
git remote set-url origin git@github.com:dinozords/raydium-pool-dashboard.git

# Отправка кода:
git push -u origin main
```

### Вариант 3: Через GitHub CLI

```bash
# Если установлен GitHub CLI:
gh repo create dinozords/raydium-pool-dashboard --public --source=. --remote=origin --push
```

## 🔑 Создание Personal Access Token (для HTTPS)

1. Перейдите на https://github.com/settings/tokens
2. Нажмите "Generate new token" → "Generate new token (classic)"
3. Выберите scope: `repo` (полный доступ к репозиториям)
4. Скопируйте токен
5. Используйте токен как пароль при `git push`

## ✅ Проверка статуса

```bash
# Проверить статус:
git status

# Проверить remote:
git remote -v

# Проверить коммиты:
git log --oneline
```

## 📝 Что уже готово

- ✅ Все файлы проекта добавлены в git
- ✅ Создан коммит с описанием
- ✅ Remote настроен на ваш GitHub репозиторий
- ✅ Ветка переименована в `main`

Осталось только выполнить `git push` с правильной аутентификацией.
