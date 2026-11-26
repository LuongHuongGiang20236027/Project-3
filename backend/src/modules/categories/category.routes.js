const express = require('express');
const router = express.Router();
const CategoryController = require('./category.controller');
const authenticateToken = require('../../middlewares/auth.middleware');

router.use(authenticateToken);

// Không có route DELETE: theo yêu cầu, danh mục không được xóa
router.get('/', CategoryController.getAll);
router.post('/', CategoryController.create);
router.put('/:id', CategoryController.update);

module.exports = router;
