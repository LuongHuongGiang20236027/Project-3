const db = require('../../config/db');

const COLUMNS = 'id, user_id, name, type, icon, color, created_at';

const CategoryModel = {
  async findAll(userId, type) {
    const params = [userId];
    let where = 'user_id = $1';
    if (type) {
      params.push(type);
      where += ' AND type = $2';
    }
    const result = await db.query(
      `SELECT ${COLUMNS} FROM categories WHERE ${where} ORDER BY created_at ASC, id ASC;`,
      params
    );
    return result.rows;
  },

  async findById(id, userId) {
    const result = await db.query(
      `SELECT ${COLUMNS} FROM categories WHERE id = $1 AND user_id = $2 LIMIT 1;`,
      [id, userId]
    );
    return result.rows[0];
  },

  async findByName(userId, type, name, excludeId = null) {
    const result = await db.query(
      `SELECT id FROM categories
       WHERE user_id = $1 AND type = $2 AND LOWER(name) = LOWER($3)
         AND ($4::uuid IS NULL OR id <> $4::uuid)
       LIMIT 1;`,
      [userId, type, name, excludeId]
    );
    return result.rows[0];
  },

  async create({ userId, name, type, icon, color }) {
    const result = await db.query(
      `INSERT INTO categories (user_id, name, type, icon, color)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING ${COLUMNS};`,
      [userId, name, type, icon, color]
    );
    return result.rows[0];
  },

  // Không cho đổi loại (EXPENSE/INCOME) để không làm sai lịch sử giao dịch
  async update(id, userId, { name, icon, color }) {
    const result = await db.query(
      `UPDATE categories
       SET name = COALESCE($3, name),
           icon = COALESCE($4, icon),
           color = COALESCE($5, color)
       WHERE id = $1 AND user_id = $2
       RETURNING ${COLUMNS};`,
      [id, userId, name ?? null, icon ?? null, color ?? null]
    );
    return result.rows[0];
  },
};

module.exports = CategoryModel;
