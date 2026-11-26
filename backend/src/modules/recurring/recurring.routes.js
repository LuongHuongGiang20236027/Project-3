const express = require('express');
const router = express.Router();
const RecurringController = require('./recurring.controller');
const authenticateToken = require('../../middlewares/auth.middleware');

router.use(authenticateToken);

router.get('/', RecurringController.getAll);
router.post('/', RecurringController.create);
router.post('/run', RecurringController.run); // phải đặt trước các route có :id
router.put('/:id', RecurringController.update);
router.delete('/:id', RecurringController.remove);

module.exports = router;
