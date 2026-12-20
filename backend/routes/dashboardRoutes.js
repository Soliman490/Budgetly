const express = require('express');
const router = express.Router();

const { getDashboardSummary } = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');

// Protected Dashboard Route
router.get('/summary', protect, getDashboardSummary);

module.exports = router;