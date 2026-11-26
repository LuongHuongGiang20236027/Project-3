const TransactionService = require('./transaction.service');
const asyncHandler = require('../../utils/asyncHandler');

const TransactionController = {
  getAll: asyncHandler(async (req, res) => {
    const data = await TransactionService.list(req.user.id, req.query);
    res.status(200).json({ success: true, data });
  }),

  create: asyncHandler(async (req, res) => {
    const data = await TransactionService.create(req.user.id, req.body || {});
    res.status(201).json({ success: true, message: 'Ghi nhận giao dịch thành công!', data });
  }),
};

module.exports = TransactionController;
