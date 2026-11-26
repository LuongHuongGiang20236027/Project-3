const CategoryService = require('./category.service');
const asyncHandler = require('../../utils/asyncHandler');

const CategoryController = {
  getAll: asyncHandler(async (req, res) => {
    const data = await CategoryService.list(req.user.id, req.query.type);
    res.status(200).json({ success: true, data });
  }),

  create: asyncHandler(async (req, res) => {
    const data = await CategoryService.create(req.user.id, req.body || {});
    res.status(201).json({ success: true, message: 'Thêm danh mục thành công!', data });
  }),

  update: asyncHandler(async (req, res) => {
    const data = await CategoryService.update(req.params.id, req.user.id, req.body || {});
    res.status(200).json({ success: true, message: 'Cập nhật danh mục thành công!', data });
  }),
};

module.exports = CategoryController;
