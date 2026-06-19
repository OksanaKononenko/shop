# Shop Backend (Node.js + Express)

Бэкенд небольшого интернет-магазина с админ-панелью (через API).

## Установка
```bash
npm install
npm start        # или: npm run dev
```
Сервер: http://localhost:3000

## Настройки (.env)
- `PORT` — порт (по умолчанию 3000)
- `JWT_SECRET` — секрет для JWT (обязательно поменяйте)
- `ADMIN_LOGIN` / `ADMIN_PASSWORD` — данные администратора (по умолчанию `admin` / `admin123`)
- `FRONTEND_URL` — адрес(а) фронтенда для CORS. Можно указать несколько через запятую, например:
  - `FRONTEND_URL=http://localhost:5173`
  - `FRONTEND_URL=http://localhost:5173,http://127.0.0.1:5173`
  - Если не задано — разрешаются запросы со **всех** адресов (удобно только для разработки!).

## CORS — запросы с другого порта/домена

Если фронтенд запускается отдельно (например, на `localhost:5173` или `127.0.0.1:5173`), браузер блокирует запросы к бэкенду из-за политики CORS.

Чтобы это исправить:
1. Открой `.env` и пропиши адрес своего фронтенда:
   ```env
   FRONTEND_URL=http://localhost:5173
   ```
2. Перезапусти бэкенд (`npm start`).

Теперь бэкенд будет разрешать запросы **только** с указанного адреса (или нескольких, если перечислены через запятую). При этом поддерживаются заголовки `Authorization` и `Content-Type`, а также cookies/credentials.

## Эндпоинты

### Авторизация
- `POST /api/auth/login` — body JSON: `{ "login": "admin", "password": "admin123" }` → `{ token }`

### Товары
- `GET /api/products` — список (публично)
- `GET /api/products/:id` — один товар (публично)
- `POST /api/products` — создать (admin, `multipart/form-data`: `image` — файл, `name`, `description`, `price`)
- `PUT /api/products/:id` — обновить (admin, те же поля, все опциональны)
- `DELETE /api/products/:id` — удалить (admin)

Для админских запросов передавайте заголовок:
```
Authorization: Bearer <token>
```

Картинки доступны по `/uploads/<filename>`. Данные хранятся в `data/products.json`.

## Пример (curl)
```bash
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"login":"admin","password":"admin123"}' | jq -r .token)

curl -X POST http://localhost:3000/api/products \
  -H "Authorization: Bearer $TOKEN" \
  -F "category=всі" -F "name=Кружка" -F "description=Керамическая" -F "price=499" \
  -F "image=@/path/to/photo.jpg"
```
