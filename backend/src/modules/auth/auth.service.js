const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const AuthModel = require('./auth.model');
const db = require('../../config/db');
const defaultData = require('./defaultData');

// Hàm định dạng ngày sinh chuẩn YYYY-MM-DD
const formatDateOnly = (d) => {
  if (!d) return null;
  if (typeof d === 'string') return d.split('T')[0];
  if (d instanceof Date && !isNaN(d.getTime())) {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  return String(d).slice(0, 10);
};

const AuthService = {
  // Đăng ký tài khoản mới
  async register({ email, password, full_name }) {
    if (!email || !password || !full_name) {
      const error = new Error('Vui lòng điền đầy đủ email, mật khẩu và họ tên!');
      error.statusCode = 400;
      throw error;
    }

    // Kiểm tra định dạng email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      const error = new Error('Định dạng email không hợp lệ!');
      error.statusCode = 400;
      throw error;
    }

    if (password.length < 6) {
      const error = new Error('Mật khẩu phải có ít nhất 6 ký tự!');
      error.statusCode = 400;
      throw error;
    }

    // Kiểm tra trùng lặp email
    const existingUser = await AuthModel.findByEmail(email);
    if (existingUser) {
      const error = new Error('Email này đã được sử dụng. Vui lòng chọn email khác!');
      error.statusCode = 409;
      throw error;
    }

    // Mã hóa mật khẩu
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    // Tạo user
    const newUser = await AuthModel.create({
      email,
      password_hash,
      full_name
    });

    // Tạo sẵn Ví mặc định và các Danh mục cơ bản (có icon + màu) cho tài khoản mới
    const client = await db.getClient();
    try {
      await client.query('BEGIN');

      for (const w of defaultData.wallets) {
        await client.query(
          `INSERT INTO accounts (user_id, name, type, balance, icon, color)
           VALUES ($1, $2, 'WALLET', $3, $4, $5);`,
          [newUser.id, w.name, w.balance, w.icon, w.color]
        );
      }

      for (const c of defaultData.categories) {
        await client.query(
          `INSERT INTO categories (user_id, name, type, icon, color)
           VALUES ($1, $2, $3, $4, $5);`,
          [newUser.id, c.name, c.type, c.icon, c.color]
        );
      }

      await client.query('COMMIT');
    } catch (sampleErr) {
      await client.query('ROLLBACK');
      console.warn('⚠️ Lỗi khi tạo dữ liệu mẫu cho user mới:', sampleErr.message);
    } finally {
      client.release();
    }

    // Tạo token JWT
    const token = this.generateToken(newUser);

    return {
      user: {
        id: newUser.id,
        email: newUser.email,
        full_name: newUser.full_name,
        date_of_birth: formatDateOnly(newUser.date_of_birth),
        gender: newUser.gender || 'Nam',
        phone: newUser.phone || null,
        avatar: newUser.avatar || null
      },
      token
    };
  },

  // Đăng nhập
  async login({ email, password }) {
    if (!email || !password) {
      const error = new Error('Vui lòng nhập email và mật khẩu!');
      error.statusCode = 400;
      throw error;
    }

    const user = await AuthModel.findByEmail(email);
    if (!user) {
      const error = new Error('Tài khoản hoặc mật khẩu không chính xác!');
      error.statusCode = 401;
      throw error;
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      const error = new Error('Tài khoản hoặc mật khẩu không chính xác!');
      error.statusCode = 401;
      throw error;
    }

    const token = this.generateToken(user);

    return {
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        date_of_birth: formatDateOnly(user.date_of_birth),
        gender: user.gender || 'Nam',
        phone: user.phone || null,
        avatar: user.avatar || null
      },
      token
    };
  },

  // Lấy thông tin user hiện tại
  async getMe(userId) {
    const user = await AuthModel.findById(userId);
    if (!user) {
      const error = new Error('Không tìm thấy người dùng!');
      error.statusCode = 404;
      throw error;
    }
    return {
      ...user,
      date_of_birth: formatDateOnly(user.date_of_birth)
    };
  },

  // Cập nhật họ tên và thông tin cá nhân
  async updateProfile(userId, { full_name, date_of_birth, gender, phone, avatar }) {
    if (full_name !== undefined && (!full_name || !full_name.trim())) {
      const error = new Error('Họ và tên không được để trống!');
      error.statusCode = 400;
      throw error;
    }
    const updated = await AuthModel.updateProfile(userId, { full_name, date_of_birth, gender, phone, avatar });
    return {
      ...updated,
      date_of_birth: formatDateOnly(updated.date_of_birth)
    };
  },

  // Đổi mật khẩu
  async changePassword(userId, { current_password, new_password }) {
    if (!current_password || !new_password) {
      const error = new Error('Vui lòng nhập mật khẩu hiện tại và mật khẩu mới!');
      error.statusCode = 400;
      throw error;
    }

    if (new_password.length < 6) {
      const error = new Error('Mật khẩu mới phải có ít nhất 6 ký tự!');
      error.statusCode = 400;
      throw error;
    }

    const user = await AuthModel.findWithPasswordById(userId);
    if (!user) {
      const error = new Error('Không tìm thấy tài khoản người dùng!');
      error.statusCode = 404;
      throw error;
    }

    const isMatch = await bcrypt.compare(current_password, user.password_hash);
    if (!isMatch) {
      const error = new Error('Mật khẩu hiện tại không chính xác!');
      error.statusCode = 400;
      throw error;
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(new_password, salt);
    await AuthModel.updatePassword(userId, password_hash);

    return { message: 'Đổi mật khẩu thành công!' };
  },

  // Helper ký token
  generateToken(user) {
    const secret = process.env.JWT_SECRET || 'super_secret_jwt_key_personal_finance_2026_pastel';
    const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
    return jwt.sign(
      {
        id: user.id,
        email: user.email,
        full_name: user.full_name
      },
      secret,
      { expiresIn }
    );
  }
};

module.exports = AuthService;

