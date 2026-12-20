const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');

// Get Dashboard Summary
const getDashboardSummary = async (req, res) => {
  try {
    const userId = req.user.id;

    const summary = await Transaction.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(userId)
        }
      },
      {
        $group: {
          _id: null,
          totalIncome: {
            $sum: {
              $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0]
            }
          },
          totalExpenses: {
            $sum: {
              $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0]
            }
          },
          transactionCount: {
            $sum: 1
          }
        }
      }
    ]);

    const totals = summary[0] || {
      totalIncome: 0,
      totalExpenses: 0,
      transactionCount: 0
    };

    const recentTransactions = await Transaction.find({
      user: userId
    })
      .sort({ date: -1 })
      .limit(5);

    return res.status(200).json({
      success: true,
      summary: {
        totalIncome: totals.totalIncome,
        totalExpenses: totals.totalExpenses,
        balance: totals.totalIncome - totals.totalExpenses,
        transactionCount: totals.transactionCount
      },
      recentTransactions
    });
  } catch (error) {
    console.error('Dashboard error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve dashboard data'
    });
  }
};

module.exports = { getDashboardSummary };