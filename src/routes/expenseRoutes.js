const express = require('express');
const {
  createExpense,
  getExpenses,
  getMonthlySummary,
  getCategorySummary,
  getExpenseById,
  updateExpense,
  deleteExpense
} = require('../controllers/expenseController');


const router = express.Router();
router.get('/summary/monthly', getMonthlySummary);
router.get('/summary/category', getCategorySummary);

router.route('/')
  .post(createExpense)
  .get(getExpenses);

router.route('/:id')
  .get(getExpenseById)
  .put(updateExpense)
  .delete(deleteExpense);

module.exports = router;
