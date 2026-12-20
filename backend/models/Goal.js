const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    title: {
      type: String,
      required: [true, 'Goal title is required'],
      trim: true,
      maxlength: 100
    },

    targetAmount: {
      type: Number,
      required: true,
      min: 0.01
    },

    savedAmount: {
      type: Number,
      default: 0,
      min: 0
    },

    deadline: {
      type: Date,
      required: true
    },

    description: {
      type: String,
      trim: true,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Goal', goalSchema);