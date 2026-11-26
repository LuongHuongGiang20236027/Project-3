const db = require('../../config/db');

const RULE_COLUMNS = 'id, user_id, name, amount, from_account_id, to_account_id, category_id, execution_day, last_executed_at, created_at';

const RecurringModel = {
  // Danh sách quy tắc kèm thông tin nguồn chi trả, danh mục và số dư nguồn
  async findAllByUser(userId) {
    const result = await db.query(
      `SELECT
         r.id, r.name, r.amount, r.from_account_id, r.to_account_id, r.category_id,
         r.execution_day, r.last_executed_at, r.created_at,
         fa.balance AS from_balance,
         fa.name AS from_name,
         json_build_object('id', fa.id, 'name', fa.name, 'type', fa.type, 'color', fa.color, 'icon', fa.icon) AS from_account,
         CASE WHEN ta.id IS NOT NULL THEN json_build_object('id', ta.id, 'name', ta.name, 'type', ta.type, 'color', ta.color, 'icon', ta.icon) ELSE NULL END AS to_account,
         CASE WHEN c.id IS NOT NULL THEN json_build_object('id', c.id, 'name', c.name, 'type', c.type, 'color', c.color, 'icon', c.icon) ELSE NULL END AS category
       FROM recurring_rules r
       JOIN accounts fa ON fa.id = r.from_account_id
       LEFT JOIN accounts ta ON ta.id = r.to_account_id
       LEFT JOIN categories c ON c.id = r.category_id
       WHERE r.user_id = $1
       ORDER BY r.execution_day ASC, r.created_at ASC;`,
      [userId]
    );
    return result.rows;
  },

  async findById(id, userId) {
    const result = await db.query(`SELECT ${RULE_COLUMNS} FROM recurring_rules WHERE id = $1 AND user_id = $2 LIMIT 1;`, [
      id,
      userId,
    ]);
    return result.rows[0];
  },

  async findAccount(userId, id) {
    const result = await db.query(`SELECT id, type, name, balance FROM accounts WHERE id = $1 AND user_id = $2 LIMIT 1;`, [id, userId]);
    return result.rows[0];
  },

  async findCategory(userId, id) {
    const result = await db.query(`SELECT id, type, name FROM categories WHERE id = $1 AND user_id = $2 LIMIT 1;`, [id, userId]);
    return result.rows[0];
  },

  async create({ userId, name, amount, fromId, toId, categoryId, day }) {
    const result = await db.query(
      `INSERT INTO recurring_rules (user_id, name, amount, from_account_id, to_account_id, category_id, execution_day)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING ${RULE_COLUMNS};`,
      [userId, name, amount, fromId, toId || null, categoryId || null, day]
    );
    return result.rows[0];
  },

  async update(id, userId, { name, amount, fromId, toId, categoryId, day }) {
    const result = await db.query(
      `UPDATE recurring_rules
       SET name = $3, amount = $4, from_account_id = $5, to_account_id = $6, category_id = $7, execution_day = $8
       WHERE id = $1 AND user_id = $2
       RETURNING ${RULE_COLUMNS};`,
      [id, userId, name, amount, fromId, toId || null, categoryId || null, day]
    );
    return result.rows[0];
  },

  async delete(id, userId) {
    const result = await db.query(`DELETE FROM recurring_rules WHERE id = $1 AND user_id = $2 RETURNING id;`, [id, userId]);
    return result.rows[0];
  },

  async findRuleIds(userId) {
    const result = await db.query(`SELECT id FROM recurring_rules WHERE user_id = $1 ORDER BY execution_day, created_at;`, [
      userId,
    ]);
    return result.rows.map((r) => r.id);
  },

  async findUserIdsWithRules() {
    const result = await db.query(`SELECT DISTINCT user_id FROM recurring_rules;`);
    return result.rows.map((r) => r.user_id);
  },

  async lockRule(client, id, userId) {
    const result = await client.query(
      `SELECT ${RULE_COLUMNS} FROM recurring_rules WHERE id = $1 AND user_id = $2 FOR UPDATE;`,
      [id, userId]
    );
    return result.rows[0];
  },

  async markExecuted(client, ruleId, isoDate) {
    await client.query(`UPDATE recurring_rules SET last_executed_at = $2 WHERE id = $1;`, [ruleId, isoDate]);
  },
};

module.exports = RecurringModel;
