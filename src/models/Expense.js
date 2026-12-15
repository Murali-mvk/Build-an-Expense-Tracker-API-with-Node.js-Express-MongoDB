const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema(
  {
    amount: {
      type: Number,
      required: [true, 'Amount is required.'],
      min: [Number.MIN_VALUE, 'Amount must be greater than zero.']
    },
    category: {
      type: String,
      required: [true, 'Category is required.'],
      trim: true
    },
    date: {
      type: Date,
      required: [true, 'Date is required.']
    },
    description: {
      type: String,
      trim: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Expense', expenseSchema);
