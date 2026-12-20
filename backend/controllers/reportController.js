const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');
const Goal = require('../models/Goal');

// Get Financial Reports
const getFinancialReports = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);

    // Income vs Expenses
    const financialSummary = await Transaction.aggregate([
      {
        $match: { user: userId }
      },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' }
        }
      }
    ]);

    const totalIncome =
      financialSummary.find(item => item._id === 'income')?.total || 0;

    const totalExpenses =
      financialSummary.find(item => item._id === 'expense')?.total || 0;

    // Expenses by Category
    const expensesByCategory = await Transaction.aggregate([
      {
        $match: {
          user: userId,
          type: 'expense'
        }
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' }
        }
      },
      {
        $sort: { total: -1 }
      }
    ]);

    // Budget Variance
    const budgets = await Budget.find({ user: userId });

    const budgetPerformance = await Promise.all(
      budgets.map(async budget => {
        const result = await Transaction.aggregate([
          {
            $match: {
              user: userId,
              type: 'expense',
              category: budget.category,
              date: {
                $gte: budget.startDate,
                $lte: budget.endDate
              }
            }
          },
          {
            $group: {
              _id: null,
              spent: { $sum: '$amount' }
            }
          }
        ]);

        const spent = result[0]?.spent || 0;

        return {
          category: budget.category,
          budgetLimit: budget.limitAmount,
          spent,
          variance: budget.limitAmount - spent
        };
      })
    );

    // Savings Progress
    const goals = await Goal.find({ user: userId });

    const savingsProgress = goals.map(goal => ({
      title: goal.title,
      targetAmount: goal.targetAmount,
      savedAmount: goal.savedAmount,
      remaining: Math.max(
        0,
        goal.targetAmount - goal.savedAmount
      ),
      percentage: Math.min(
        100,
        Math.round(
          (goal.savedAmount / goal.targetAmount) * 100
        )
      )
    }));

    return res.status(200).json({
      success: true,

      incomeVsExpenses: {
        totalIncome,
        totalExpenses,
        netSavings: totalIncome - totalExpenses
      },

      expensesByCategory,

      budgetPerformance,

      savingsProgress
    });

  } catch (error) {
    console.error('Reports error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Failed to generate financial reports'
    });
  }
};

module.exports = { getFinancialReports };