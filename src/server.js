require('dotenv').config();

const express = require('express');
const connectDB = require('./config/db');
const expenseRoutes = require('./routes/expenseRoutes');
const budgetRoutes = require('./routes/budgetRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json({ strict: false }));

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api/expenses', expenseRoutes);
app.use('/api/budget', budgetRoutes);
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});
app.use(errorHandler);

async function startServer() {
  try {
    await connectDB();
    app.listen(port, () => {
      console.log(`Expense Tracker API is listening on port ${port}.`);
    });
  } catch (error) {
    console.error(`Unable to start the API: ${error.message}`);
    process.exitCode = 1;
  }
}

if (require.main === module) {
  startServer();
}

module.exports = app;
