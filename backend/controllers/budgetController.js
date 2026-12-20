const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');

// Create Budget
const createBudget = async (req, res) => {
  try {
    const { category, limitAmount, period, startDate, endDate } = req.body;

    if (new Date(endDate) <= new Date(startDate)) {
      return res.status(400).json({
        success: false,
        message: 'End date must be after start date'
      });
    }

    const budget = await Budget.create({
      user: req.user.id,
      category,
      limitAmount,
      period,
      startDate,
      endDate
    });

    return res.status(201).json({
      success: true,
      message: 'Budget created successfully',
      budget
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.code === 11000
        ? 'Budget already exists for this category and period'
        : error.message
    });
  }
};

// Get All Budgets
const getBudgets = async (req, res) => {
  try {
    const budgets = await Budget.find({
      user: req.user.id
    }).sort({ createdAt: -1 });

    const budgetsWithProgress = await Promise.all(
      budgets.map(async (budget) => {
        const result = await Transaction.aggregate([
          {
            $match: {
              user: budget.user,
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
        const remaining = budget.limitAmount - spent;

        return {
          ...budget.toObject(),
          spent,
          remaining,
          percentage: Math.round(
            (spent / budget.limitAmount) * 100
          )
        };
      })
    );

    return res.status(200).json({
      success: true,
      count: budgetsWithProgress.length,
      budgets: budgetsWithProgress
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve budgets'
    });
  }
};

// Update Budget
const updateBudget = async (req, res) => {
  try {
    const allowedFields = [
      'category',
      'limitAmount',
      'period',
      'startDate',
      'endDate'
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields provided for update'
      });
    }

    const existingBudget = await Budget.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!existingBudget) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found'
      });
    }

    const finalStartDate = updates.startDate || existingBudget.startDate;
    const finalEndDate = updates.endDate || existingBudget.endDate;

    const start = new Date(finalStartDate);
const end = new Date(finalEndDate);

if (
  Number.isNaN(start.getTime()) ||
  Number.isNaN(end.getTime()) ||
  end <= start
) {
  return res.status(400).json({
    success: false,
    message: 'Please provide valid dates, and end date must be after start date'
  });
}

    const budget = await Budget.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id
      },
      { $set: updates },
      {
        new: true,
        runValidators: true
      }
    );

    return res.status(200).json({
      success: true,
      message: 'Budget updated successfully',
      budget
    });

  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.code === 11000
        ? 'Budget already exists'
        : error.message
    });
  }
};
// Delete Budget
const deleteBudget = async (req, res) => {
  try {
    const budget = await Budget.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Budget deleted successfully'
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: 'Invalid budget ID'
    });
  }
};

module.exports = {
  createBudget,
  getBudgets,
  updateBudget,
  deleteBudget
};