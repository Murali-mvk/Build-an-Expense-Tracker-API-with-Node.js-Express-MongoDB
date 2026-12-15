
const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema(
  {
    month: {
      type: Number,
      required: true,
      min: 1,
      max: 12
    },
    year: {
      type: Number,
      required: true,
      min: 2000
    },
    amount: {
      type: Number,
      required: true,
      min: [Number.MIN_VALUE, 'Budget must be greater than zero.']
    }
  },
  { timestamps: true }
);

// Only one budget is allowed for each month and year.
budgetSchema.index({ month: 1, year: 1 }, { unique: true });

module.exports = mongoose.model('Budget', budgetSchema);
