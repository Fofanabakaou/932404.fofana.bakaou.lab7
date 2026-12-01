// db.js — работа с базой данных SQLite (создание таблицы и CRUD-функции)
// Используется встроенный модуль Node.js node:sqlite (ничего устанавливать не нужно)

const { DatabaseSync } = require('node:sqlite');
const path = require('path');

// 1. Открываем (или создаём) файл базы данных reviews.db
const db = new DatabaseSync(path.join(__dirname, 'reviews.db'));

// 2. Создаём таблицу reviews, если её ещё нет
db.exec(`
  CREATE TABLE IF NOT EXISTS reviews (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    rating     INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment    TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// 3. Тестовые данные — только если таблица пустая
const { count } = db.prepare('SELECT COUNT(*) AS count FROM reviews').get();
if (count === 0) {
  const insert = db.prepare('INSERT INTO reviews (product_id, rating, comment) VALUES (?, ?, ?)');
  insert.run(12, 5, 'Отличный товар');
  insert.run(12, 4, 'Хорошо, но дорого');
  insert.run(12, 3, 'Нормально');
  insert.run(7, 2, 'Не понравилось');
}

// ---------- CRUD-функции ----------

// CREATE — добавить отзыв, вернуть созданную запись
function createReview(productId, rating, comment) {
  const result = db
    .prepare('INSERT INTO reviews (product_id, rating, comment) VALUES (?, ?, ?)')
    .run(productId, rating, comment);
  return getReviewById(result.lastInsertRowid);
}

// READ — все отзывы (или отзывы одного товара), новые сверху
function getReviews(productId) {
  if (productId !== undefined) {
    return db
      .prepare('SELECT * FROM reviews WHERE product_id = ? ORDER BY created_at DESC, id DESC')
      .all(productId);
  }
  return db.prepare('SELECT * FROM reviews ORDER BY created_at DESC, id DESC').all();
}

// READ — один отзыв по id
function getReviewById(id) {
  return db.prepare('SELECT * FROM reviews WHERE id = ?').get(id);
}

// UPDATE — изменить оценку и комментарий
function updateReview(id, rating, comment) {
  const result = db
    .prepare('UPDATE reviews SET rating = ?, comment = ? WHERE id = ?')
    .run(rating, comment, id);
  return result.changes > 0 ? getReviewById(id) : null;
}

// DELETE — удалить отзыв, вернуть true/false
function deleteReview(id) {
  const result = db.prepare('DELETE FROM reviews WHERE id = ?').run(id);
  return result.changes > 0;
}

// Средний рейтинг товара — считается в самой БД через AVG()
function getAvgRating(productId) {
  return db
    .prepare(`SELECT ROUND(AVG(rating), 2) AS avgRating, COUNT(*) AS count
              FROM reviews WHERE product_id = ?`)
    .get(productId);
}

module.exports = {
  createReview,
  getReviews,
  getReviewById,
  updateReview,
  deleteReview,
  getAvgRating
};
