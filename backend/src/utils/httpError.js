// Tạo lỗi HTTP kèm status code để error middleware trả về đúng mã
const httpError = (statusCode, message) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

module.exports = httpError;
