const express = require('express');
const cors = require('cors');
require('dotenv').config();

const errorHandler = require('./middlewares/error.middleware');

// Nạp các Router Module
const authRoutes = require('./modules/auth/auth.routes');
const { walletRoutes, jarRoutes } = require('./modules/accounts/account.routes');
const categoryRoutes = require('./modules/categories/category.routes');
const budgetRoutes = require('./modules/budgets/budget.routes');
const transactionRoutes = require('./modules/transactions/transaction.routes');
const recurringRoutes = require('./modules/recurring/recurring.routes');
const reportRoutes = require('./modules/reports/report.routes');
const noteRoutes = require('./modules/notes/note.routes');

const app = express();

// Middlewares
app.use(cors({
  origin: '*', // Cho phép kết nối từ Frontend
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Route kiểm tra hoạt động (Healthcheck)
app.get(['/health', '/api/health'], (req, res) => {
  res.status(200).json({
    status: 'OK',
    version: '1.2.0',
    message: 'SelfMoney API is running smoothly!',
    timestamp: new Date().toISOString()
  });
});

// Đăng ký các Route API: Hỗ trợ cả tiền tố /api và tiền tố trực tiếp phòng trường hợp Frontend gọi thẳng
const registerRoutes = (prefix = '/api') => {
  app.use(`${prefix}/auth`, authRoutes);
  app.use(`${prefix}/wallets`, walletRoutes);
  app.use(`${prefix}/jars`, jarRoutes);
  app.use(`${prefix}/categories`, categoryRoutes);
  app.use(`${prefix}/budgets`, budgetRoutes);
  app.use(`${prefix}/transactions`, transactionRoutes);
  app.use(`${prefix}/recurring`, recurringRoutes);
  app.use(`${prefix}/reports`, reportRoutes);
  app.use(`${prefix}/notes`, noteRoutes);
};

registerRoutes('/api');
registerRoutes('');

// Bắt 404 cho các route không tồn tại
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Đường dẫn API ${req.originalUrl} không tồn tại!`
  });
});

// Middleware xử lý lỗi tập trung
app.use(errorHandler);

module.exports = app;

