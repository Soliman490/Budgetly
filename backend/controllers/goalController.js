const Goal = require('../models/Goal');

// Create Goal
const createGoal = async (req, res) => {
  try {
    const { title, targetAmount, savedAmount, deadline, description } = req.body;

    const goal = await Goal.create({
      user: req.user.id,
      title,
      targetAmount,
      savedAmount,
      deadline,
      description
    });

    return res.status(201).json({
      success: true,
      message: 'Goal created successfully',
      goal
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Get All Goals
const getGoals = async (req, res) => {
  try {
    const goals = await Goal.find({
      user: req.user.id
    }).sort({ createdAt: -1 });

    const goalsWithProgress = goals.map((goal) => ({
      ...goal.toObject(),
      remaining: Math.max(0, goal.targetAmount - goal.savedAmount),
      percentage: Math.min(
        100,
        Math.round((goal.savedAmount / goal.targetAmount) * 100)
      )
    }));

    return res.status(200).json({
      success: true,
      count: goalsWithProgress.length,
      goals: goalsWithProgress
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve goals'
    });
  }
};

// Update Goal
const updateGoal = async (req, res) => {
  try {
    const allowedFields = [
      'title',
      'targetAmount',
      'savedAmount',
      'deadline',
      'description'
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
        message: 'No valid fields provided'
      });
    }

    const goal = await Goal.findOneAndUpdate(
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

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Goal updated successfully',
      goal
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Delete Goal
const deleteGoal = async (req, res) => {
  try {
    const goal = await Goal.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Goal deleted successfully'
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: 'Invalid goal ID'
    });
  }
};

module.exports = {
  createGoal,
  getGoals,
  updateGoal,
  deleteGoal
};