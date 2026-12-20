const express = require('express');
const router = express.Router();

const {
  createBudget,
  getBudgets,
  updateBudget,
  deleteBudget
} = require('../controllers/budgetController');

const { protect } = require('../middleware/authMiddleware');

// All budget routes require authentication
router.use(protect);

router.post('/', createBudget);
router.get('/', getBudgets);
router.put('/:id', updateBudget);
router.delete('/:id', deleteBudget);

module.exports = router;