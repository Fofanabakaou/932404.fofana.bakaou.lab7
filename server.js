// Лабораторная работа №7, вариант 20 — «Отзывы о товаре»
// Фофана Бакау, гр. 932404

const express = require('express');
const path = require('path');
const db = require('./db'); // наш модуль с CRUD-функциями

const app = express();
const PORT = process.env.PORT || 3000;

// Логирование запросов
app.use((req, res, next) => {
  console.log(`${req.method} ${req.originalUrl}`);
  next();
});

app.use(express.json()); // читать JSON из тела запроса (для POST и PUT)
app.use(express.static(path.join(__dirname, 'public'))); // страница для проверки

// ---------- Проверки (валидация) ----------

// Целое положительное число (для id и product_id)
function toPositiveInt(value) {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : null;
}

// Оценка: целое число от 1 до 5
function isValidRating(value) {
  return Number.isInteger(value) && value >= 1 && value <= 5;
}

// ---------- Маршруты ----------

// READ: GET /api/reviews  и  GET /api/reviews?product_id=12
app.get('/api/reviews', (req, res) => {
  if (req.query.product_id === undefined) {
    return res.json(db.getReviews());
  }
  const productId = toPositiveInt(req.query.product_id);
  if (!productId) {
    return res.status(400).json({ error: 'product_id must be a positive integer' });
  }
  res.json(db.getReviews(productId));
});

// READ: GET /api/reviews/:id — один отзыв
app.get('/api/reviews/:id', (req, res) => {
  const id = toPositiveInt(req.params.id);
  const review = id && db.getReviewById(id);
  if (!review) {
    return res.status(404).json({ error: 'Review not found' });
  }
  res.json(review);
});

// CREATE: POST /api/reviews   тело: { product_id, rating, comment }
app.post('/api/reviews', (req, res) => {
  const { product_id, rating, comment = '' } = req.body;
  const productId = toPositiveInt(product_id);

  if (!productId) {
    return res.status(400).json({ error: 'product_id must be a positive integer' });
  }
  if (!isValidRating(rating)) {
    return res.status(400).json({ error: 'rating must be an integer from 1 to 5' });
  }

  const review = db.createReview(productId, rating, String(comment));
  res.status(201).json(review); // 201 — запись создана
});

// UPDATE: PUT /api/reviews/:id   тело: { rating, comment }
app.put('/api/reviews/:id', (req, res) => {
  const id = toPositiveInt(req.params.id);
  const { rating, comment = '' } = req.body;

  if (!isValidRating(rating)) {
    return res.status(400).json({ error: 'rating must be an integer from 1 to 5' });
  }
  const review = id && db.updateReview(id, rating, String(comment));
  if (!review) {
    return res.status(404).json({ error: 'Review not found' });
  }
  res.json(review);
});

// DELETE: DELETE /api/reviews/:id
app.delete('/api/reviews/:id', (req, res) => {
  const id = toPositiveInt(req.params.id);
  if (!id || !db.deleteReview(id)) {
    return res.status(404).json({ error: 'Review not found' });
  }
  res.json({ message: 'Review deleted', id });
});

// Средний рейтинг: GET /api/products/:id/avgRating
app.get('/api/products/:id/avgRating', (req, res) => {
  const productId = toPositiveInt(req.params.id);
  if (!productId) {
    return res.status(400).json({ error: 'product id must be a positive integer' });
  }
  const { avgRating, count } = db.getAvgRating(productId);
  res.json({ product_id: productId, avgRating, count });
});

// Всё остальное — 404
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}: http://localhost:${PORT}`);
});
