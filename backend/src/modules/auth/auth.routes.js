const express = require('express');
const router = express.Router();
const AuthController = require('./auth.controller');
const authenticateToken = require('../../middlewares/auth.middleware');

// Các route công khai
router.post('/register', AuthController.register);
router.post('/login', AuthController.login);

// Route yêu cầu xác thực
router.get('/me', authenticateToken, AuthController.getMe);
router.put('/profile', authenticateToken, AuthController.updateProfile);
router.put('/change-password', authenticateToken, AuthController.changePassword);

module.exports = router;

