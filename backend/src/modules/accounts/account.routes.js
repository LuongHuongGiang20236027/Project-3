const express = require('express');
const makeAccountController = require('./account.controller');
const authenticateToken = require('../../middlewares/auth.middleware');

// Không có route DELETE: theo yêu cầu, Ví và Hũ không được xóa
const buildRouter = (type) => {
  const controller = makeAccountController(type);
  const router = express.Router();
  router.use(authenticateToken);
  router.get('/', controller.getAll);
  router.get('/:id', controller.getById);
  router.post('/', controller.create);
  router.put('/:id', controller.update);
  return router;
};

module.exports = {
  walletRoutes: buildRouter('WALLET'),
  jarRoutes: buildRouter('JAR'),
};
