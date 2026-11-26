const BudgetService = require('./budget.service');
const asyncHandler = require('../../utils/asyncHandler');

const BudgetController = {
  getAll: asyncHandler(async (req, res) => {
    const data = await BudgetService.list(req.user.id, req.query);
    res.status(200).json({ success: true, data });
  }),

  create: asyncHandler(async (req, res) => {
    const data = await BudgetService.create(req.user.id, req.body || {});
    res.status(201).json({ success: true, message: 'Đặt ngân sách thành công!', data });
  }),

  update: asyncHandler(async (req, res) => {
    const data = await BudgetService.update(req.params.id, req.user.id, req.body || {});
    res.status(200).json({ success: true, message: 'Cập nhật hạn mức thành công!', data });
  }),
};

module.exports = BudgetController;
