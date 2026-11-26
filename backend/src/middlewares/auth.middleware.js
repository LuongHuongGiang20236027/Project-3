const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  // Định dạng: "Bearer <token>"
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Vui lòng đăng nhập để tiếp tục (Không tìm thấy Token)'
    });
  }

  try {
    const secret = process.env.JWT_SECRET || 'super_secret_jwt_key_personal_finance_2026_pastel';
    const decoded = jwt.verify(token, secret);
    req.user = decoded; // { id, email, full_name }
    next();
  } catch (err) {
    // 401 để FE tự động đưa người dùng về trang đăng nhập
    return res.status(401).json({
      success: false,
      message: 'Phiên đăng nhập đã hết hạn hoặc không hợp lệ. Vui lòng đăng nhập lại!'
    });
  }
};

module.exports = authenticateToken;
