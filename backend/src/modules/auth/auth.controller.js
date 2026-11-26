const AuthService = require('./auth.service');

const AuthController = {
  // POST /api/auth/register
  async register(req, res, next) {
    try {
      const { email, password, full_name } = req.body;
      const data = await AuthService.register({ email, password, full_name });
      return res.status(201).json({
        success: true,
        message: 'Đăng ký tài khoản thành công!',
        data
      });
    } catch (error) {
      next(error);
    }
  },

  // POST /api/auth/login
  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const data = await AuthService.login({ email, password });
      return res.status(200).json({
        success: true,
        message: 'Đăng nhập thành công!',
        data
      });
    } catch (error) {
      next(error);
    }
  },

  // GET /api/auth/me
  async getMe(req, res, next) {
    try {
      const userId = req.user.id;
      const user = await AuthService.getMe(userId);
      return res.status(200).json({
        success: true,
        data: user
      });
    } catch (error) {
      next(error);
    }
  },

  // PUT /api/auth/profile
  async updateProfile(req, res, next) {
    try {
      const { full_name, date_of_birth, gender, phone, avatar } = req.body;
      const user = await AuthService.updateProfile(req.user.id, {
        full_name,
        date_of_birth,
        gender,
        phone,
        avatar
      });
      return res.status(200).json({
        success: true,
        message: 'Cập nhật thông tin thành công!',
        data: user
      });
    } catch (error) {
      next(error);
    }
  },

  // PUT /api/auth/change-password
  async changePassword(req, res, next) {
    try {
      const { current_password, new_password } = req.body;
      const result = await AuthService.changePassword(req.user.id, {
        current_password,
        new_password
      });
      return res.status(200).json({
        success: true,
        message: result.message
      });
    } catch (error) {
      next(error);
    }
  }
};

module.exports = AuthController;

