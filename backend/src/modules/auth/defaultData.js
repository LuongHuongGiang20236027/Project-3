// Dữ liệu khởi tạo cho tài khoản mới (khớp schema: accounts + categories có icon/màu)
module.exports = {
  wallets: [
    { name: 'Tiền mặt', icon: 'banknote', color: '#CAFFBF', balance: 0 },
  ],
  categories: [
    { name: 'Ăn uống', type: 'EXPENSE', icon: 'utensils', color: '#FFD6A5' },
    { name: 'Di chuyển', type: 'EXPENSE', icon: 'car', color: '#A0C4FF' },
    { name: 'Mua sắm', type: 'EXPENSE', icon: 'shopping-bag', color: '#FFC6FF' },
    { name: 'Hóa đơn & Tiện ích', type: 'EXPENSE', icon: 'receipt', color: '#FDFFB6' },
    { name: 'Giải trí', type: 'EXPENSE', icon: 'gamepad', color: '#E2D9F3' },
    { name: 'Sức khỏe', type: 'EXPENSE', icon: 'heart-pulse', color: '#FFCCD5' },
    { name: 'Lương', type: 'INCOME', icon: 'briefcase', color: '#CAFFBF' },
    { name: 'Thu nhập phụ', type: 'INCOME', icon: 'coins', color: '#BDE0FE' },
  ],
};
