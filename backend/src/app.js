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
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'SelfMoney API is running smoothly!',
    timestamp: new Date().toISOString()
  });
});

// Đăng ký các Route API
app.use('/api/auth', authRoutes);
app.use('/api/wallets', walletRoutes);
app.use('/api/jars', jarRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/recurring', recurringRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/notes', noteRoutes);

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

