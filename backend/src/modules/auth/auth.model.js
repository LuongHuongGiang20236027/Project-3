const db = require('../../config/db');

const AuthModel = {
  // Tìm người dùng theo email
  async findByEmail(email) {
    const text = 'SELECT * FROM users WHERE email = $1 LIMIT 1;';
    const result = await db.query(text, [email.toLowerCase().trim()]);
    return result.rows[0];
  },

  // Tìm người dùng theo id
  async findById(id) {
    const text = 'SELECT id, email, full_name, date_of_birth, gender, phone, avatar, created_at FROM users WHERE id = $1 LIMIT 1;';
    const result = await db.query(text, [id]);
    return result.rows[0];
  },

  // Tìm người dùng theo id có lấy password_hash
  async findWithPasswordById(id) {
    const text = 'SELECT * FROM users WHERE id = $1 LIMIT 1;';
    const result = await db.query(text, [id]);
    return result.rows[0];
  },

  // Cập nhật thông tin cá nhân
  async updateProfile(id, { full_name, date_of_birth, gender, phone, avatar }) {
    const updates = [];
    const values = [];
    let idx = 1;

    if (full_name !== undefined) {
      updates.push(`full_name = $${idx++}`);
      values.push(full_name ? full_name.trim() : null);
    }
    if (date_of_birth !== undefined) {
      updates.push(`date_of_birth = $${idx++}`);
      values.push(date_of_birth || null);
    }
    if (gender !== undefined) {
      updates.push(`gender = $${idx++}`);
      values.push(gender || null);
    }
    if (phone !== undefined) {
      updates.push(`phone = $${idx++}`);
      values.push(phone ? phone.trim() : null);
    }
    if (avatar !== undefined) {
      updates.push(`avatar = $${idx++}`);
      values.push(avatar || null);
    }

    if (updates.length === 0) {
      return this.findById(id);
    }

    values.push(id);
    const text = `
      UPDATE users 
      SET ${updates.join(', ')}
      WHERE id = $${idx}
      RETURNING id, email, full_name, date_of_birth, gender, phone, avatar, created_at;
    `;
    const result = await db.query(text, values);
    return result.rows[0];
  },

  // Đổi mật khẩu
  async updatePassword(id, password_hash) {
    const text = 'UPDATE users SET password_hash = $1 WHERE id = $2;';
    await db.query(text, [password_hash, id]);
    return true;
  },

  // Tạo người dùng mới
  async create({ email, password_hash, full_name, avatar }) {
    const text = `
      INSERT INTO users (email, password_hash, full_name, avatar)
      VALUES ($1, $2, $3, $4)
      RETURNING id, email, full_name, avatar, created_at;
    `;
    const values = [email.toLowerCase().trim(), password_hash, full_name.trim(), avatar || null];
    const result = await db.query(text, values);
    return result.rows[0];
  }
};

module.exports = AuthModel;

