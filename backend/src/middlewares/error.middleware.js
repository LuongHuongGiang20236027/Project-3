// Middleware bắt lỗi tập trung (Centralized Error Handler)
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Đã có lỗi hệ thống xảy ra, vui lòng thử lại sau!';

  // Lỗi từ PostgreSQL
  if (err.code === '22P02') {
    statusCode = 400;
    message = 'Dữ liệu gửi lên không hợp lệ!';
  } else if (err.code === '23505') {
    statusCode = 409;
    message = 'Dữ liệu này đã tồn tại!';
  } else if (err.code === '23503') {
    statusCode = 400;
    message = 'Dữ liệu liên quan không tồn tại hoặc đang được sử dụng!';
  } else if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Nội dung gửi lên không phải JSON hợp lệ!';
  }

  if (statusCode >= 500) {
    console.error('🔥 [Unhandled Error]:', err);
    message = 'Đã có lỗi hệ thống xảy ra, vui lòng thử lại sau!';
  }

  res.status(statusCode).json({
    success: false,
    message,
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
};

module.exports = errorHandler;
