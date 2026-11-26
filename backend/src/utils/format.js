// Định dạng tiền VND dùng trong thông báo lỗi / cảnh báo
const formatVND = (n) => `${(Number(n) || 0).toLocaleString('vi-VN')} đ`;

module.exports = { formatVND };
