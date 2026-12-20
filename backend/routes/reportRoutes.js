const express = require('express');
const router = express.Router();

const {
  getFinancialReports
} = require('../controllers/reportController');

const { protect } = require('../middleware/authMiddleware');

router.get('/summary', protect, getFinancialReports);

module.exports = router;