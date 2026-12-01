# Лабораторная работа №7. SQLite и CRUD — вариант 20

**Фофана Бакау, гр. 932404**

Тема: «Отзывы о товаре». Express + база данных SQLite, CRUD-операции над таблицей `reviews`.

## Запуск

```bash
npm install
npm start
```

Открыть: http://localhost:3000 — страница для проверки (добавить, показать, удалить отзывы).

SQLite подключается через встроенный модуль Node.js `node:sqlite` (Node.js 22.13+), отдельно устанавливать ничего не нужно. Файл базы `reviews.db` создаётся автоматически при первом запуске.

## Таблица

```sql
CREATE TABLE reviews (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL,
  rating     INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment    TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## Маршруты

| Метод | Маршрут | CRUD | Ответ |
|---|---|---|---|
| GET | `/api/reviews` | Read | все отзывы, новые сверху |
| GET | `/api/reviews?product_id=12` | Read | отзывы товара 12 |
| GET | `/api/reviews/:id` | Read | один отзыв или 404 |
| POST | `/api/reviews` | Create | созданный отзыв, 201 |
| PUT | `/api/reviews/:id` | Update | изменённый отзыв или 404 |
| DELETE | `/api/reviews/:id` | Delete | `{ message }` или 404 |
| GET | `/api/products/:id/avgRating` | — | `{ product_id, avgRating, count }` (AVG в SQL) |

Ошибки: `rating` не целое число от 1 до 5 → **400**; неверный `product_id` → **400**; отзыв не найден → **404**.

## Проверка из терминала (Windows PowerShell)

Сервер должен быть запущен (`npm start`). Команды выполняются по порядку, на новой базе (с тестовыми данными). Под каждой командой — **результат**, который вернул сервер.

### 1. Получить все отзывы — `GET /api/reviews`

```powershell
curl.exe http://localhost:3000/api/reviews
```
Результат — **200 OK**, отзывы отсортированы по дате (новые сверху):
```json
[
  {"id":4,"product_id":7,"rating":2,"comment":"Не понравилось","created_at":"2026-12-01 06:06:38"},
  {"id":3,"product_id":12,"rating":3,"comment":"Нормально","created_at":"2026-12-01 06:06:38"},
  {"id":2,"product_id":12,"rating":4,"comment":"Хорошо, но дорого","created_at":"2026-12-01 06:06:38"},
  {"id":1,"product_id":12,"rating":5,"comment":"Отличный товар","created_at":"2026-12-01 06:06:38"}
]
```

### 2. Отзывы одного товара — `GET /api/reviews?product_id=12`

```powershell
curl.exe "http://localhost:3000/api/reviews?product_id=12"
```
Результат — **200 OK**, только товар 12:
```json
[
  {"id":3,"product_id":12,"rating":3,"comment":"Нормально","created_at":"2026-12-01 06:06:38"},
  {"id":2,"product_id":12,"rating":4,"comment":"Хорошо, но дорого","created_at":"2026-12-01 06:06:38"},
  {"id":1,"product_id":12,"rating":5,"comment":"Отличный товар","created_at":"2026-12-01 06:06:38"}
]
```

### 3. Средний рейтинг — `GET /api/products/12/avgRating`

```powershell
curl.exe http://localhost:3000/api/products/12/avgRating
```
Результат — **200 OK**. Оценки 5, 4, 3 → среднее (5 + 4 + 3) / 3 = **4**, посчитано в БД функцией `AVG`:
```json
{"product_id":12,"avgRating":4,"count":3}
```

### 4. Добавить отзыв — `POST /api/reviews`

```powershell
curl.exe -X POST http://localhost:3000/api/reviews -H "Content-Type: application/json" -d '{\"product_id\":12,\"rating\":5,\"comment\":\"Супер\"}'
```
Результат — **201 Created**, сервер вернул созданную запись с новым `id`:
```json
{"id":5,"product_id":12,"rating":5,"comment":"Супер","created_at":"2026-12-01 06:06:39"}
```

### 5. Ошибка валидации — оценка 9

```powershell
curl.exe -X POST http://localhost:3000/api/reviews -H "Content-Type: application/json" -d '{\"product_id\":12,\"rating\":9}'
```
Результат — **400 Bad Request**, запись в БД не добавлена:
```json
{"error":"rating must be an integer from 1 to 5"}
```

### 6. Изменить отзыв — `PUT /api/reviews/1`

```powershell
curl.exe -X PUT http://localhost:3000/api/reviews/1 -H "Content-Type: application/json" -d '{\"rating\":2,\"comment\":\"Изменил мнение\"}'
```
Результат — **200 OK**, оценка и комментарий изменены:
```json
{"id":1,"product_id":12,"rating":2,"comment":"Изменил мнение","created_at":"2026-12-01 06:06:38"}
```

### 7. Удалить отзыв — `DELETE /api/reviews/1`

```powershell
curl.exe -X DELETE http://localhost:3000/api/reviews/1
```
Результат — **200 OK**:
```json
{"message":"Review deleted","id":1}
```

### 8. Несуществующий отзыв

```powershell
curl.exe http://localhost:3000/api/reviews/999
```
Результат — **404 Not Found**:
```json
{"error":"Review not found"}
```

> Чтобы увидеть код ответа, добавьте ключ `-i`: `curl.exe -i http://localhost:3000/api/reviews/999` → первая строка `HTTP/1.1 404 Not Found`.

## Карточки результата на странице

На странице http://localhost:3000 вверху две карточки:

- **Средний рейтинг товара** — число, звёзды и количество отзывов (данные из `GET /api/products/:id/avgRating`). Товар берётся из фильтра, а если фильтр пустой — из поля «ID товара».
- **Последний запрос к API** — метод и адрес запроса, код ответа (зелёный — успех, красный — ошибка) и JSON, который вернул сервер. Так результат каждой операции (GET, POST, DELETE) виден прямо на странице.

## Структура

```
lab7/
├── package.json   зависимости (express) и скрипт start
├── server.js      Express-маршруты и валидация
├── db.js          база данных: таблица и CRUD-функции
└── public/
    └── index.html страница для проверки API
```
