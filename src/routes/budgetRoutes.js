const express = require('express');

const {
  setBudget,
  getBudgetStatus
} = require('../controllers/budgetController');

const router = express.Router();

router.put('/', setBudget);
router.get('/status', getBudgetStatus);

module.exports = router;