# CORK — Clown or King

CORK — публичная арена заявок и вердиктов. Пользователь приносит историю, находку или спор, прикладывает пруф и смотрит, какой вердикт вынесет аудитория. На заявку можно выбрать корону или колпак и оставить аргумент.

## Стек

React, TypeScript и Vite. Zustand хранит состояние интерфейса. Supabase отвечает за Auth, Postgres и API. Стили приложения используют CSS-переменные `--cork-*`, компоненты `cork-*` и утилиты Tailwind. Оформление можно переключать между Obsidian Blood, Acid Pop и Blueprint.

`src/app` задаёт маршруты и оформление. Страницы собирают интерфейс из `widgets`, `features` и `entities`. Общие компоненты, типы и клиент Supabase находятся в `src/shared`. Принципы продукта описаны в [product.md](product.md), правила работы над репозиторием — в [rules](rules/README.md).

## Как работает арена

- Новая заявка сразу доступна в ленте другим пользователям. Статус `pending` означает, что модератор ещё проверяет пруф. `verified` означает подтверждение пруфа, `rejected` скрывает заявку из арены.
- Заявки хранятся в `achievements`. Тип и контекст заявки читаются из `meta`. Представление `arena_items` используется для ленты и сортировки.
- `toggle_reaction` записывает вердикт. Корона стоит один голос, колпак — два. На одну заявку можно поставить одну реакцию. Бюджет составляет десять голосов и обновляется в понедельник в 00:00 UTC.
- Челленджи связывают заявки с временными аренами. Рейтинг показывает королей, клоунов и скаутов.

| Маршрут | Экран |
| --- | --- |
| `/feed` | Лента |
| `/friends`, `/search` | Друзья и поиск людей |
| `/challenges`, `/challenges/:id` | Челленджи |
| `/leaderboard` | Рейтинг |
| `/profile/:id`, `/profile/me` | Профиль |
| `/me` | Мои заявки |
| `/settings` | Настройки |
| `/login`, `/register` | Вход и регистрация |
| `/admin` | Модерация |

## Локальный запуск

Установите Node.js, Docker и [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started). Затем установите npm-зависимости.

```sh
npm ci
```

На macOS и Linux запустите `./start.sh`. На Windows используйте `start.cmd` или `.\start.ps1` из PowerShell. Скрипты исходят из того, что Supabase CLI доступен как `supabase` в PATH. Откроется [локальное приложение](http://localhost:5173).

Для ручного запуска поднимите Docker и выполните `supabase start`. Создайте `.env.local` с адресом API и публичным ключом из вывода `supabase status`. Скрипт `start.sh` создаёт этот файл при первом запуске.

```dotenv
VITE_SUPABASE_URL=<локальный URL API>
VITE_SUPABASE_ANON_KEY=<локальный публичный ключ>
```

Затем запустите `npm run dev`. Для остановки Vite нажмите Ctrl+C. Команда `supabase stop` останавливает локальную Supabase и сохраняет данные. `supabase db reset` пересоздаёт локальную БД и загружает данные из `supabase/seed.sql`.

## Проверки

```sh
npm test
npm run lint
npx tsc -b
npm run build
npm run e2e
supabase test db
```

Vitest проверяет приложение, Playwright проверяет пользовательские сценарии. Для `supabase test db` нужна запущенная локальная Supabase с применёнными миграциями.
