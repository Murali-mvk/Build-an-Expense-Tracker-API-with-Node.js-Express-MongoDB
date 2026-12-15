
const Budget = require('../models/Budget');
const Expense = require('../models/Expense');

// Create or update a monthly budget
async function setBudget(req, res, next) {
  try {
    const { month, year, amount } = req.body;

    if (
      !Number.isInteger(month) ||
      month < 1 ||
      month > 12 ||
      !Number.isInteger(year) ||
      year < 2000 ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      return res.status(400).json({
        success: false,
        message:
          'Provide a valid month (1-12), year (2000 or later), and positive budget amount.'
      });
    }

    const budget = await Budget.findOneAndUpdate(
      { month, year },
      { $set: { amount } },
      {
        returnDocument: 'after',
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    return res.status(200).json({
      success: true,
      message: 'Monthly budget saved successfully.',
      data: budget
    });
  } catch (error) {
    return next(error);
  }
}

// Check monthly budget status
async function getBudgetStatus(req, res, next) {
  try {
    const month = Number(req.query.month);
    const year = Number(req.query.year);

    if (
      !Number.isInteger(month) ||
      month < 1 ||
      month > 12 ||
      !Number.isInteger(year) ||
      year < 2000
    ) {
      return res.status(400).json({
        success: false,
        message: 'Provide a valid month (1-12) and year (2000 or later).'
      });
    }

    const budget = await Budget.findOne({ month, year });

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'Monthly budget not found.'
      });
    }

    const startDate = new Date(Date.UTC(year, month - 1, 1));
    const endDate = new Date(Date.UTC(year, month, 1));

    const result = await Expense.aggregate([
      {
        $match: {
          date: {
            $gte: startDate,
            $lt: endDate
          }
        }
      },
      {
        $group: {
          _id: null,
          totalSpent: { $sum: '$amount' }
        }
      }
    ]);

    const totalSpent =
      result.length > 0 ? result[0].totalSpent : 0;

    const remaining = budget.amount - totalSpent;
    const exceeded = totalSpent > budget.amount;

    return res.status(200).json({
      success: true,
      data: {
        month,
        year,
        budget: budget.amount,
        totalSpent,
        remaining,
        exceeded,
        alert: exceeded
          ? 'Budget exceeded!'
          : 'You are within your monthly budget.'
      }
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  setBudget,
  getBudgetStatus
};
