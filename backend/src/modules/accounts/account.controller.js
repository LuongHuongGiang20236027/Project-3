const AccountService = require('./account.service');
const asyncHandler = require('../../utils/asyncHandler');

// Controller dùng chung cho Ví (WALLET) và Hũ (JAR)
const makeAccountController = (type) => ({
  getAll: asyncHandler(async (req, res) => {
    const data = await AccountService.list(req.user.id, type);
    res.status(200).json({ success: true, data });
  }),

  getById: asyncHandler(async (req, res) => {
    const data = await AccountService.getOne(req.params.id, req.user.id, type);
    res.status(200).json({ success: true, data });
  }),

  create: asyncHandler(async (req, res) => {
    const data = await AccountService.create(req.user.id, type, req.body || {});
    res.status(201).json({
      success: true,
      message: type === 'WALLET' ? 'Tạo ví mới thành công!' : 'Tạo hũ mới thành công!',
      data,
    });
  }),

  update: asyncHandler(async (req, res) => {
    const data = await AccountService.update(req.params.id, req.user.id, type, req.body || {});
    res.status(200).json({ success: true, message: 'Cập nhật thành công!', data });
  }),
});

module.exports = makeAccountController;
