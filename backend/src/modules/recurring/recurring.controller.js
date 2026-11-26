const RecurringService = require('./recurring.service');
const asyncHandler = require('../../utils/asyncHandler');

const RecurringController = {
  getAll: asyncHandler(async (req, res) => {
    const data = await RecurringService.list(req.user.id);
    res.status(200).json({ success: true, data });
  }),

  create: asyncHandler(async (req, res) => {
    const data = await RecurringService.create(req.user.id, req.body || {});
    res.status(201).json({ success: true, message: 'Tạo quy tắc trích tiền thành công!', data });
  }),

  update: asyncHandler(async (req, res) => {
    const data = await RecurringService.update(req.params.id, req.user.id, req.body || {});
    res.status(200).json({ success: true, message: 'Cập nhật quy tắc thành công!', data });
  }),

  remove: asyncHandler(async (req, res) => {
    const data = await RecurringService.remove(req.params.id, req.user.id);
    res.status(200).json({ success: true, message: 'Đã xóa quy tắc!', data });
  }),

  // POST /api/recurring/run
  run: asyncHandler(async (req, res) => {
    const data = await RecurringService.runForUser(req.user.id);
    res.status(200).json({ success: true, data });
  }),
};

module.exports = RecurringController;
