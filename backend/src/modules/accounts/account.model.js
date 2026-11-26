const db = require('../../config/db');

const COLUMNS = 'id, user_id, name, type, balance, icon, color, created_at';

const AccountModel = {
  async findAll(userId, type) {
    const params = [userId];
    let where = 'user_id = $1';
    if (type) {
      params.push(type);
      where += ' AND type = $2';
    }
    const result = await db.query(
      `SELECT ${COLUMNS} FROM accounts WHERE ${where} ORDER BY created_at ASC, id ASC;`,
      params
    );
    return result.rows;
  },

  async findById(id, userId, type) {
    const params = [id, userId];
    let where = 'id = $1 AND user_id = $2';
    if (type) {
      params.push(type);
      where += ' AND type = $3';
    }
    const result = await db.query(`SELECT ${COLUMNS} FROM accounts WHERE ${where} LIMIT 1;`, params);
    return result.rows[0];
  },

  async create({ userId, name, type, balance, icon, color }) {
    const result = await db.query(
      `INSERT INTO accounts (user_id, name, type, balance, icon, color)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING ${COLUMNS};`,
      [userId, name, type, balance, icon, color]
    );
    return result.rows[0];
  },

  // Chỉ cho sửa tên / icon / màu. Số dư chỉ thay đổi qua giao dịch.
  async update(id, userId, { name, icon, color }) {
    const result = await db.query(
      `UPDATE accounts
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

module.exports = AccountModel;
