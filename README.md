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

```powershell
curl.exe http://localhost:3000/api/reviews
curl.exe "http://localhost:3000/api/reviews?product_id=12"
curl.exe http://localhost:3000/api/products/12/avgRating
curl.exe -X POST http://localhost:3000/api/reviews -H "Content-Type: application/json" -d '{\"product_id\":12,\"rating\":5,\"comment\":\"Супер\"}'
curl.exe -X POST http://localhost:3000/api/reviews -H "Content-Type: application/json" -d '{\"product_id\":12,\"rating\":9}'
curl.exe -X PUT http://localhost:3000/api/reviews/1 -H "Content-Type: application/json" -d '{\"rating\":2,\"comment\":\"Изменил мнение\"}'
curl.exe -X DELETE http://localhost:3000/api/reviews/1
```

## Структура

```
lab7/
├── package.json   зависимости (express) и скрипт start
├── server.js      Express-маршруты и валидация
├── db.js          база данных: таблица и CRUD-функции
└── public/
    └── index.html страница для проверки API
```
