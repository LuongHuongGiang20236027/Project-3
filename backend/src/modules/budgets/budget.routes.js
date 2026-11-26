const express = require('express');
const router = express.Router();
const BudgetController = require('./budget.controller');
const authenticateToken = require('../../middlewares/auth.middleware');

router.use(authenticateToken);

router.get('/', BudgetController.getAll);
router.post('/', BudgetController.create);
router.put('/:id', BudgetController.update);

module.exports = router;
