const express = require('express');
const router = express.Router();
const ReportController = require('./report.controller');
const authenticateToken = require('../../middlewares/auth.middleware');

router.use(authenticateToken);

router.get('/dashboard', ReportController.getDashboard);

module.exports = router;
