const express = require('express');
const router = express.Router();
const TransactionController = require('./transaction.controller');
const authenticateToken = require('../../middlewares/auth.middleware');

router.use(authenticateToken);

// Theo yêu cầu: chỉ xem lịch sử và thêm giao dịch (không sửa / xóa)
router.get('/', TransactionController.getAll);
router.post('/', TransactionController.create);

module.exports = router;
