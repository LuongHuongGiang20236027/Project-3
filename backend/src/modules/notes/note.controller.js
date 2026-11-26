const NoteService = require('./note.service');
const asyncHandler = require('../../utils/asyncHandler');

const NoteController = {
  getAll: asyncHandler(async (req, res) => {
    const data = await NoteService.list(req.user.id, req.query);
    res.status(200).json({ success: true, data });
  }),

  getReminders: asyncHandler(async (req, res) => {
    const data = await NoteService.getReminders(req.user.id);
    res.status(200).json({ success: true, data });
  }),

  create: asyncHandler(async (req, res) => {
    const data = await NoteService.create(req.user.id, req.body || {});
    res.status(201).json({ success: true, message: 'Thêm ghi chú thành công!', data });
  }),

  update: asyncHandler(async (req, res) => {
    const data = await NoteService.update(req.params.id, req.user.id, req.body || {});
    res.status(200).json({ success: true, message: 'Cập nhật ghi chú thành công!', data });
  }),

  toggle: asyncHandler(async (req, res) => {
    const data = await NoteService.toggle(req.params.id, req.user.id);
    res.status(200).json({ success: true, message: 'Cập nhật trạng thái thành công!', data });
  }),

  delete: asyncHandler(async (req, res) => {
    await NoteService.delete(req.params.id, req.user.id);
    res.status(200).json({ success: true, message: 'Đã xóa ghi chú!' });
  }),
};

module.exports = NoteController;
