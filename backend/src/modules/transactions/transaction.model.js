const db = require('../../config/db');

// Trả về giao dịch kèm thông tin ví/hũ/danh mục (giống JOIN) để FE hiển thị ngay
const ENRICHED_SELECT = `
  SELECT
    t.id, t.type, t.amount, t.from_account_id, t.to_account_id, t.category_id,
    to_char(t.transaction_date AT TIME ZONE 'UTC', 'YYYY-MM-DD') AS transaction_date,
    t.note, t.image_url, t.created_at,
    CASE WHEN fa.id IS NULL THEN NULL ELSE
      json_build_object('id', fa.id, 'name', fa.name, 'type', fa.type, 'color', fa.color, 'icon', fa.icon)
    END AS from_account,
    CASE WHEN ta.id IS NULL THEN NULL ELSE
      json_build_object('id', ta.id, 'name', ta.name, 'type', ta.type, 'color', ta.color, 'icon', ta.icon)
    END AS to_account,
    CASE WHEN c.id IS NULL THEN NULL ELSE
      json_build_object('id', c.id, 'name', c.name, 'type', c.type, 'color', c.color, 'icon', c.icon)
    END AS category
  FROM transactions t
  LEFT JOIN accounts fa ON fa.id = t.from_account_id
  LEFT JOIN accounts ta ON ta.id = t.to_account_id
  LEFT JOIN categories c ON c.id = t.category_id
`;

const ORDER = `ORDER BY t.transaction_date DESC, t.created_at DESC, t.id DESC`;

const TransactionModel = {
  async findAll(userId, { start, end, type, accountId, categoryId, search }) {
    const params = [userId];
    const where = ['t.user_id = $1'];

    if (start && end) {
      params.push(start, end);
      where.push(
        `(t.transaction_date AT TIME ZONE 'UTC')::date >= $${params.length - 1}::date`,
        `(t.transaction_date AT TIME ZONE 'UTC')::date < $${params.length}::date`
      );
    }
    if (type) {
      params.push(type);
      where.push(`t.type = $${params.length}`);
    }
    if (accountId) {
      params.push(accountId);
      where.push(`(t.from_account_id = $${params.length} OR t.to_account_id = $${params.length})`);
    }
    if (categoryId) {
      params.push(categoryId);
      where.push(`t.category_id = $${params.length}`);
    }
    if (search && search.trim()) {
      params.push(`%${search.trim()}%`);
      where.push(
        `(t.note ILIKE $${params.length} OR c.name ILIKE $${params.length} OR fa.name ILIKE $${params.length} OR ta.name ILIKE $${params.length})`
      );
    }

    const result = await db.query(`${ENRICHED_SELECT} WHERE ${where.join(' AND ')} ${ORDER};`, params);
    return result.rows;
  },

  async findRecent(userId, limit = 6) {
    const result = await db.query(`${ENRICHED_SELECT} WHERE t.user_id = $1 ${ORDER} LIMIT $2;`, [userId, limit]);
    return result.rows;
  },

  async findById(id, userId, client = db) {
    const result = await client.query(`${ENRICHED_SELECT} WHERE t.id = $1 AND t.user_id = $2 LIMIT 1;`, [id, userId]);
    return result.rows[0];
  },

  // Các hàm dưới đây nhận `client` để chạy trong cùng một DB transaction
  async lockAccounts(client, userId, ids) {
    const result = await client.query(
      `SELECT id, name, type, balance FROM accounts
       WHERE user_id = $1 AND id = ANY($2::uuid[])
       ORDER BY id
       FOR UPDATE;`,
      [userId, ids]
    );
    return result.rows;
  },

  async findCategory(client, userId, id) {
    const result = await client.query(
      `SELECT id, type FROM categories WHERE id = $1 AND user_id = $2 LIMIT 1;`,
      [id, userId]
    );
    return result.rows[0];
  },

  async adjustBalance(client, accountId, delta) {
    await client.query(`UPDATE accounts SET balance = balance + $2 WHERE id = $1;`, [accountId, delta]);
  },

  async insert(client, { userId, type, amount, fromId, toId, categoryId, date, note, imageUrl = null }) {
    const result = await client.query(
      `INSERT INTO transactions
         (user_id, type, amount, from_account_id, to_account_id, category_id, transaction_date, note, image_url)
       VALUES ($1, $2, $3, $4, $5, $6, ($7::date)::timestamp AT TIME ZONE 'UTC', $8, $9)
       RETURNING id;`,
      [userId, type, amount, fromId, toId, categoryId, date, note, imageUrl]
    );
    return result.rows[0].id;
  },
};

module.exports = TransactionModel;
