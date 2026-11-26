const db = require('../../config/db');

const NoteModel = {
  // Lấy toàn bộ ghi chú/lời nhắc trong tháng của user
  async findByMonth(userId, month, year) {
    const result = await db.query(
      `SELECT
         id,
         title,
         amount::float8 AS amount,
         note_date,
         remind_before_days,
         color,
         note,
         is_completed,
         created_at
       FROM calendar_notes
       WHERE user_id = $1
         AND EXTRACT(MONTH FROM note_date) = $2
         AND EXTRACT(YEAR FROM note_date) = $3
       ORDER BY note_date ASC, created_at ASC;`,
      [userId, month, year]
    );
    return result.rows;
  },

  // Lấy các lời nhắc sắp đến hạn chưa hoàn thành (cho chuông thông báo Header)
  async findUpcomingReminders(userId) {
    const result = await db.query(
      `SELECT
         id,
         title,
         amount::float8 AS amount,
         note_date,
         remind_before_days,
         color,
         note,
         is_completed,
         (note_date - CURRENT_DATE)::int AS days_left
       FROM calendar_notes
       WHERE user_id = $1
         AND is_completed = FALSE
         AND note_date >= CURRENT_DATE
         AND note_date <= (CURRENT_DATE + (COALESCE(remind_before_days, 3) || ' days')::interval)::date
       ORDER BY note_date ASC;`,
      [userId]
    );
    return result.rows;
  },

  async findById(id, userId) {
    const result = await db.query(
      `SELECT id, title, amount::float8 AS amount, note_date, remind_before_days, color, note, is_completed, created_at
       FROM calendar_notes
       WHERE id = $1 AND user_id = $2
       LIMIT 1;`,
      [id, userId]
    );
    return result.rows[0];
  },

  async create({ userId, title, amount = 0, note_date, remind_before_days = 3, color = '#A0C4FF', note = '' }) {
    const result = await db.query(
      `INSERT INTO calendar_notes (user_id, title, amount, note_date, remind_before_days, color, note)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, title, amount::float8 AS amount, note_date, remind_before_days, color, note, is_completed, created_at;`,
      [userId, title, amount, note_date, remind_before_days, color, note]
    );
    return result.rows[0];
  },

  async update(id, userId, { title, amount, note_date, remind_before_days, color, note, is_completed }) {
    const result = await db.query(
      `UPDATE calendar_notes
       SET title = COALESCE($3, title),
           amount = COALESCE($4, amount),
           note_date = COALESCE($5, note_date),
           remind_before_days = COALESCE($6, remind_before_days),
           color = COALESCE($7, color),
           note = COALESCE($8, note),
           is_completed = COALESCE($9, is_completed)
       WHERE id = $1 AND user_id = $2
       RETURNING id, title, amount::float8 AS amount, note_date, remind_before_days, color, note, is_completed, created_at;`,
      [id, userId, title, amount, note_date, remind_before_days, color, note, is_completed]
    );
    return result.rows[0];
  },

  async toggleComplete(id, userId) {
    const result = await db.query(
      `UPDATE calendar_notes
       SET is_completed = NOT is_completed
       WHERE id = $1 AND user_id = $2
       RETURNING id, title, amount::float8 AS amount, note_date, remind_before_days, color, note, is_completed, created_at;`,
      [id, userId]
    );
    return result.rows[0];
  },

  async delete(id, userId) {
    const result = await db.query(
      `DELETE FROM calendar_notes WHERE id = $1 AND user_id = $2 RETURNING id;`,
      [id, userId]
    );
    return result.rowCount > 0;
  }
};

module.exports = NoteModel;
