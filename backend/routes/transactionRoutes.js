const express = require('express');
const router = express.Router();

const {
  createTransaction,
  getTransactions,
  updateTransaction,
  deleteTransaction
} = require('../controllers/transactionController');

const { protect } = require('../middleware/authMiddleware');

// All routes are protected
router.use(protect);

// POST /api/transactions
router.post('/', createTransaction);

// GET /api/transactions
router.get('/', getTransactions);

// PUT /api/transactions/:id
router.put('/:id', updateTransaction);

// DELETE /api/transactions/:id
router.delete('/:id', deleteTransaction);

module.exports = router;