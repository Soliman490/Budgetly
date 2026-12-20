const express = require('express');
const router = express.Router();

const {
  register,
  login,
  getMe,
  changePassword
} = require('../controllers/authController');

const { protect } = require('../middleware/authMiddleware');

// Public Routes
router.post('/register', register);
router.post('/login', login);

// Protected Routes
router.get('/me', protect, getMe);
router.put('/change-password', protect, changePassword);

module.exports = router;
