const db = require('../../config/db');

const BudgetModel = {
  // Danh sách ngân sách trong tháng kèm số đã chi (chỉ tính giao dịch EXPENSE của đúng danh mục)
  async findByMonth(userId, month, year, start, end) {
    const result = await db.query(
      `SELECT
         b.id, b.category_id, b.amount_limit, b.month, b.year, b.created_at,
         json_build_object('id', c.id, 'name', c.name, 'type', c.type, 'color', c.color, 'icon', c.icon) AS category,
         COALESCE((
           SELECT SUM(t.amount) FROM transactions t
           WHERE t.user_id = b.user_id
             AND t.type = 'EXPENSE'
             AND t.category_id = b.category_id
             AND (t.transaction_date AT TIME ZONE 'UTC')::date >= $4::date
             AND (t.transaction_date AT TIME ZONE 'UTC')::date < $5::date
         ), 0)::float8 AS spent
       FROM budgets b
       JOIN categories c ON c.id = b.category_id
       WHERE b.user_id = $1 AND b.month = $2 AND b.year = $3
       ORDER BY b.created_at ASC;`,
      [userId, month, year, start, end]
    );
    return result.rows;
  },

  async findById(id, userId) {
    const result = await db.query(
      `SELECT id, category_id, amount_limit, month, year, created_at
       FROM budgets WHERE id = $1 AND user_id = $2 LIMIT 1;`,
      [id, userId]
    );
    return result.rows[0];
  },

  async findExisting(userId, categoryId, month, year) {
    const result = await db.query(
      `SELECT id FROM budgets WHERE user_id = $1 AND category_id = $2 AND month = $3 AND year = $4 LIMIT 1;`,
      [userId, categoryId, month, year]
    );
    return result.rows[0];
  },

  async findCategory(userId, categoryId) {
    const result = await db.query(`SELECT id, type FROM categories WHERE id = $1 AND user_id = $2 LIMIT 1;`, [
      categoryId,
      userId,
    ]);
    return result.rows[0];
  },

  async create({ userId, categoryId, amountLimit, month, year }) {
    const result = await db.query(
      `INSERT INTO budgets (user_id, category_id, amount_limit, month, year)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, category_id, amount_limit, month, year, created_at;`,
      [userId, categoryId, amountLimit, month, year]
    );
    return result.rows[0];
  },

  async updateLimit(id, userId, amountLimit) {
    const result = await db.query(
      `UPDATE budgets SET amount_limit = $3 WHERE id = $1 AND user_id = $2
       RETURNING id, category_id, amount_limit, month, year, created_at;`,
      [id, userId, amountLimit]
    );
    return result.rows[0];
  },
};

module.exports = BudgetModel;
