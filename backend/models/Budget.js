const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    category: {
      type: String,
      required: [true, 'Budget category is required'],
      trim: true
    },

    limitAmount: {
      type: Number,
      required: [true, 'Budget limit is required'],
      min: [0.01, 'Budget limit must be greater than zero']
    },

    period: {
      type: String,
      enum: ['weekly', 'monthly', 'yearly'],
      default: 'monthly'
    },

    startDate: {
      type: Date,
      required: true
    },

    endDate: {
      type: Date,
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate budgets for the same user and category
budgetSchema.index(
  { user: 1, category: 1, period: 1 },
  { unique: true }
);

module.exports = mongoose.model('Budget', budgetSchema);