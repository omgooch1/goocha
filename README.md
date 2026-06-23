# ABZAKOVO24

Сайт проката горнолыжного снаряжения в Абзаково: React SPA + Vercel KV + serverless API.

## Стек

- **Vite + React** — фронтенд
- **Framer Motion** — анимации
- **Vercel KV** — хранение каталога, заявок и обратной связи
- **Vercel Serverless Functions** — API (`/api/*`)

## Локальная разработка

```bash
npm install
npm run dev:ui
```

API работает через in-memory fallback (если KV не подключён). Откройте http://localhost:5173

Полный стек как на Vercel:

```bash
npx vercel dev
```

## Деплой на Vercel

1. Импортируйте репозиторий в [Vercel](https://vercel.com)
2. **Storage → Marketplace → Upstash Redis** (или существующий KV store) → Link to project
3. Добавьте Environment Variables:

| Variable | Описание |
|----------|----------|
| `ADMIN_PASSWORD` | Пароль админ-панели |
| `SESSION_SECRET` | Случайная строка для подписи cookie |
| `TELEGRAM_BOT_TOKEN` | (опционально) Токен бота |
| `TELEGRAM_CHAT_ID` | (опционально) Chat ID |

`KV_REST_API_URL` и `KV_REST_API_TOKEN` подставляются автоматически при подключении KV.

4. Deploy

## Страницы

- `/` — главная, каталог, формы
- `/rules` — правила аренды
- `/admin` — админ-панель (пароль из `ADMIN_PASSWORD`)

## API

| Метод | Путь | Auth |
|-------|------|------|
| GET | `/api/catalog` | — |
| POST | `/api/applications` | — |
| POST | `/api/feedback` | — |
| POST | `/api/admin/login` | — |
| POST | `/api/admin/logout` | cookie |
| GET | `/api/admin/data` | cookie |
| PUT | `/api/admin/catalog` | cookie |
| PATCH | `/api/admin/applications` | cookie |
| POST | `/api/telegram` | cookie |
