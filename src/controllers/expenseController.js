const mongoose = require('mongoose');
const Expense = require('../models/Expense');

function isValidDate(value) {
  if (typeof value !== 'string' || value.trim() === '') {
    return false;
  }

  const parsedDate = new Date(value);
  if (Number.isNaN(parsedDate.getTime())) {
    return false;
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return parsedDate.toISOString().slice(0, 10) === value;
  }

  return true;
}

function validateExpenseInput(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return ['Request body must be a JSON object.'];
  }

  const errors = [];

  if (typeof body.amount !== 'number' || !Number.isFinite(body.amount) || body.amount <= 0) {
    errors.push('Amount must be a positive number.');
  }

  if (typeof body.category !== 'string' || body.category.trim() === '') {
    errors.push('Category is required and must be a non-empty string.');
  }

  if (!isValidDate(body.date)) {
    errors.push('Date is required and must be a valid date string (for example, YYYY-MM-DD).');
  }

  if (body.description !== undefined && typeof body.description !== 'string') {
    errors.push('Description must be a string.');
  }

  return errors;
}

function validateId(id) {
  return mongoose.isObjectIdOrHexString(id);
}

async function createExpense(req, res, next) {
  try {
    const errors = validateExpenseInput(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ success: false, errors });
    }

    const expense = await Expense.create({
      amount: req.body.amount,
      category: req.body.category,
      date: req.body.date,
      description: req.body.description
    });

    return res.status(201).json({ success: true, data: expense });
  } catch (error) {
    return next(error);
  }
}


async function getExpenses(req, res, next) {
  try {
    const { category, startDate, endDate } = req.query;

    // Build the MongoDB filter dynamically.
    const filter = {};

    // 1. Category filtering
    if (category !== undefined) {
      if (typeof category !== 'string' || category.trim() === '') {
        return res.status(400).json({
          success: false,
          message: 'Category filter must be a non-empty string.'
        });
      }

      filter.category = category.trim();
    }

    // 2. Date filtering
    if (startDate !== undefined || endDate !== undefined) {
      if (
        (startDate !== undefined && !isValidDate(startDate)) ||
        (endDate !== undefined && !isValidDate(endDate))
      ) {
        return res.status(400).json({
          success: false,
          message: 'Start date and end date must be valid dates (YYYY-MM-DD).'
        });
      }

      const dateFilter = {};

      if (startDate !== undefined) {
        dateFilter.$gte = new Date(startDate);
      }

      if (endDate !== undefined) {
        const inclusiveEndDate = new Date(endDate);
        inclusiveEndDate.setUTCHours(23, 59, 59, 999);
        dateFilter.$lte = inclusiveEndDate;
      }

      if (
        startDate !== undefined &&
        endDate !== undefined &&
        new Date(startDate) > new Date(endDate)
      ) {
        return res.status(400).json({
          success: false,
          message: 'Start date cannot be after end date.'
        });
      }

      filter.date = dateFilter;
    }

    // 3. Retrieve matching expenses
    const expenses = await Expense.find(filter)
      .sort({ date: -1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: expenses.length,
      data: expenses
    });
  } catch (error) {
    return next(error);
  }
}
async function getMonthlySummary(req, res, next) {
  try {
    const summary = await Expense.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' }
          },
          totalAmount: { $sum: '$amount' }
        }
      },
      {
        $sort: {
          '_id.year': 1,
          '_id.month': 1
        }
      }
    ]);

    return res.status(200).json({
      success: true,
      data: summary
    });
  } catch (error) {
    return next(error);
  }
}
async function getCategorySummary(req, res, next) {
  try {
    const summary = await Expense.aggregate([
      {
        $group: {
          _id: '$category',
          totalAmount: { $sum: '$amount' }
        }
      },
      {
        $sort: {
          totalAmount: -1
        }
      }
    ]);

    return res.status(200).json({
      success: true,
      data: summary
    });
  } catch (error) {
    return next(error);
  }
}

async function getExpenseById(req, res, next) {
  try {
    if (!validateId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid expense ID.' });
    }

    const expense = await Expense.findById(req.params.id);
    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense not found.' });
    }

    return res.status(200).json({ success: true, data: expense });
  } catch (error) {
    return next(error);
  }
}

async function updateExpense(req, res, next) {
  try {
    if (!validateId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid expense ID.' });
    }

    const errors = validateExpenseInput(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ success: false, errors });
    }

    const expense = await Expense.findByIdAndUpdate(
      req.params.id,
      {
        amount: req.body.amount,
        category: req.body.category,
        date: req.body.date,
        description: req.body.description
      },
      { new: true, runValidators: true }
    );

    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense not found.' });
    }

    return res.status(200).json({ success: true, data: expense });
  } catch (error) {
    return next(error);
  }
}

async function deleteExpense(req, res, next) {
  try {
    if (!validateId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid expense ID.' });
    }

    const expense = await Expense.findByIdAndDelete(req.params.id);
    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'Expense deleted successfully.',
      data: expense
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createExpense,
  getExpenses,
  getMonthlySummary,
  getCategorySummary,
  getExpenseById,
  updateExpense,
  deleteExpense
};