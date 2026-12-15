# SapphireIQ Expense Tracker API

A beginner-friendly REST API for managing personal expenses. The first implementation milestone provides expense CRUD operations using Node.js, Express, MongoDB Atlas, and Mongoose. Filtering, aggregation summaries, and budgets are intentionally not included until their respective modules are approved.

## Module 1 objectives

- Create, list, retrieve, update, and delete expenses.
- Validate positive numeric amounts, non-empty categories, valid dates, and MongoDB IDs.
- Return clear JSON errors for invalid input and missing expenses.
- Keep database credentials in environment variables.

## Technologies

- Node.js and JavaScript (CommonJS)
- Express.js
- MongoDB Atlas and Mongoose
- dotenv
- nodemon for development

## Folder structure

```text
src/
  config/db.js                 MongoDB connection
  controllers/expenseController.js
                               Expense CRUD and request validation
  middleware/errorHandler.js  Shared server error responses
  models/Expense.js           Expense Mongoose schema
  routes/expenseRoutes.js     Expense endpoints
  server.js                   Express app and startup
.env.example                  Safe environment variable template
.gitignore                    Excludes secrets and dependencies
package.json                  Dependencies and run scripts
```

## Installation and database configuration

1. Install Node.js (LTS recommended) and create a MongoDB Atlas cluster.
2. In this project directory, install dependencies:

   ```sh
   npm install
   ```

3. Copy `.env.example` to `.env` and replace the example MongoDB URI with your Atlas connection string. Ensure the Atlas network access list and database user permit the connection. Do not commit `.env`.
4. Start the API:

   ```sh
   npm run dev
   ```

   Or use `npm start` for a normal start.

The application logs a success message after MongoDB connects and only starts listening after a successful connection. A missing or unreachable database prevents startup and is reported in the terminal.

## Environment variables

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | HTTP port (defaults to `3000`) | `3000` |
| `MONGODB_URI` | MongoDB Atlas connection string | `mongodb+srv://...` |

## API endpoints (Module 1)

Base URL: `http://localhost:3000`

All JSON request bodies use the `Content-Type: application/json` header.

| Method | Endpoint | Purpose | Success |
| --- | --- | --- | --- |
| GET | `/health` | Check whether the API process is serving requests | `200` |
| POST | `/api/expenses` | Create an expense | `201` |
| GET | `/api/expenses` | List expenses, newest date first | `200` |
| GET | `/api/expenses/:id` | Retrieve an expense | `200` |
| PUT | `/api/expenses/:id` | Replace expense fields | `200` |
| DELETE | `/api/expenses/:id` | Delete an expense | `200` |

### Expense fields

| Field | Type | Required | Rules |
| --- | --- | --- | --- |
| `amount` | Number | Yes | Must be greater than zero |
| `category` | String | Yes | Must not be blank |
| `date` | String | Yes | A valid date such as `2026-12-01` |
| `description` | String | No | Optional |

### Create an expense

```http
POST /api/expenses
Content-Type: application/json
```

```json
{
  "amount": 18.5,
  "category": "Food",
  "date": "2026-12-01",
  "description": "Lunch"
}
```

Example success response (`201`):

```json
{
  "success": true,
  "data": {
    "_id": "675000000000000000000001",
    "amount": 18.5,
    "category": "Food",
    "date": "2026-12-01T00:00:00.000Z",
    "description": "Lunch"
  }
}
```

Mongoose also adds `createdAt` and `updatedAt` timestamps.

### List expenses

```http
GET /api/expenses
```

Example (`200`):

```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "_id": "675000000000000000000001",
      "amount": 18.5,
      "category": "Food",
      "date": "2026-12-01T00:00:00.000Z",
      "description": "Lunch"
    }
  ]
}
```

### Retrieve, update, and delete

Replace `:id` with the `_id` from a response. `PUT /api/expenses/:id` accepts all required fields:

```json
{
  "amount": 22,
  "category": "Food",
  "date": "2026-12-02",
  "description": "Dinner"
}
```

GET and PUT return `{ "success": true, "data": { ... } }`. DELETE returns `200` with a success message and the deleted record.

### Error responses

- `400 Bad Request`: invalid amount, missing/blank required field, invalid date, or malformed MongoDB ID.
- `404 Not Found`: valid MongoDB ID but no matching expense, or an unknown route.
- `500 Internal Server Error`: unexpected server-side failure.

Example validation error:

```json
{
  "success": false,
  "errors": [
    "Amount must be a positive number."
  ]
}
```

## Postman checks for Module 1

1. Start the API and confirm `GET http://localhost:3000/health` returns `200`.
2. Create an expense with the example JSON above; expect `201` and save its `_id`.
3. List expenses; expect `200` and find the created record.
4. Retrieve it with `GET /api/expenses/{id}`; expect `200`.
5. Update it with `PUT /api/expenses/{id}` and the full JSON body; expect `200`.
6. Delete it with `DELETE /api/expenses/{id}`; expect `200`.
7. Retrieve the deleted ID again; expect `404`.
8. Try a negative amount, missing category, impossible date (`2026-02-31`), and malformed ID (`not-an-id`); expect `400` for each invalid request.

No Postman requests have been executed as part of this setup. Save screenshots of your own successful Postman runs in `screenshots/` if your submission requires them.

## Next modules

Filtering, monthly/category aggregation, and monthly budgets are intentionally deferred until Module 1 has been reviewed and approved.
# SapphireIQ – Expense Tracker API

## Project Overview

The Expense Tracker API is a backend application developed using Node.js, Express.js, MongoDB, and Mongoose.

It allows users to manage expenses, filter expense records, generate spending summaries, and monitor monthly budgets.

The project demonstrates REST API development, database integration, CRUD operations, input validation, MongoDB aggregation, and budget management.

## Technologies Used

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- Postman
- JavaScript

## Project Modules

### Module 1 – Expense CRUD Operations and Validation

Implemented the basic expense management functionality.

Features:
- Create a new expense.
- Retrieve all expenses.
- Retrieve an individual expense by ID.
- Update an existing expense.
- Delete an expense.
- Validate required fields.
- Reject zero and negative expense amounts.
- Validate expense dates and input data.

**Testing:** CRUD operations and validation scenarios were tested using Postman. Successful operations and invalid-input responses were recorded in `results.txt`.

### Module 2 – Category and Date Filtering

Implemented filtering functionality to retrieve expenses based on specific conditions.

Features:
- Filter expenses by category.
- Filter expenses using a start date.
- Filter expenses using an end date.
- Filter expenses within a date range.
- Validate date inputs.
- Reject invalid or reversed date ranges.

**Testing:** Category filtering, date filtering, and date-range validation were tested using Postman. Test descriptions and results are documented in `results.txt`.

### Module 3 – Aggregation and Expense Summaries

Implemented MongoDB aggregation pipelines to calculate spending summaries.

Features:
- Calculate monthly expense totals.
- Generate category-wise expense summaries.
- Use MongoDB `$group`, `$sum`, and `$sort` operations.
- Organize summary results for API responses.

**Testing:**

- Monthly summary endpoint returned HTTP 200.
- December 2026 expense total: ₹850.
- Category-wise summary returned:
  - Food: ₹750
  - Transport: ₹100.

### Module 4 – Monthly Budget Alerts

Implemented monthly budget management and spending alerts.

Features:
- Create a monthly budget.
- Update an existing monthly budget.
- Retrieve monthly budget status.
- Calculate total spending for a selected month.
- Calculate the remaining budget.
- Detect when expenses exceed the monthly budget.
- Return an alert when the budget is exceeded.

**Testing:**

- Created a December 2026 budget of ₹5,000.
- Retrieved the monthly budget status successfully.
- Updated the budget to ₹500.
- Verified total expenses of ₹850.
- Verified remaining budget of -₹350.
- Confirmed `exceeded: true`.
- Confirmed the alert message: `Budget exceeded!`.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/expenses` | Create an expense |
| GET | `/api/expenses` | Retrieve expenses |
| GET | `/api/expenses/:id` | Retrieve one expense |
| PUT | `/api/expenses/:id` | Update an expense |
| DELETE | `/api/expenses/:id` | Delete an expense |
| GET | `/api/expenses/summary/monthly` | Monthly summary |
| GET | `/api/expenses/summary/category` | Category summary |
| PUT | `/api/budget` | Create or update a budget |
| GET | `/api/budget/status` | Retrieve budget status |

## Database

MongoDB Atlas is used as the database, and Mongoose is used for database connectivity and schema management.

The application contains two main models:

- **Expense:** Stores amount, category, date, and description.
- **Budget:** Stores monthly budget amount, month, and year.

The MongoDB connection string is configured through environment variables.

## Testing and Results

All API endpoints were tested using Postman.

The `results.txt` file contains the testing documentation for all four modules, including:

- Test case descriptions.
- HTTP methods and endpoints.
- Expected and actual results where recorded.
- Validation test scenarios.
- Successful API responses.
- Budget calculation and alert verification.

Screenshots of the Postman requests and responses are stored in the `screenshots` folder.

## Project Structure

```text
Expense Tracker API/
│
├── src/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── expenseController.js
│   │   └── budgetController.js
│   │
│   ├── middleware/
│   │   └── errorHandler.js
│   │
│   ├── models/
│   │   ├── Expense.js
│   │   └── Budget.js
│   │
│   ├── routes/
│   │   ├── expenseRoutes.js
│   │   └── budgetRoutes.js
│   │
│   └── server.js
│
├── screenshots/
│   ├── module-1/
│   ├── module-2/
│   ├── module-3/
│   └── module-4/
│
├── results.txt
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the project folder

```bash
cd "Build an Expense Tracker API with Node.js, Express & MongoDB"
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root:

```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string
```

Use your actual MongoDB Atlas connection string. Never commit your `.env` file.

### 5. Start the server

```bash
npm start
```

The API runs at:

`http://localhost:3000`

Health check:

`GET http://localhost:3000/health`

Expected response:

```json
{
  "status": "ok"
}
```

## Testing Tool

Postman was used to test the API endpoints, validate responses, and verify database operations.

Refer to `results.txt` for test documentation and the `screenshots` folder for visual evidence.

## Conclusion

The Expense Tracker API demonstrates the development of a backend application with expense management, filtering, aggregation, and monthly budget monitoring.

All four project modules have been implemented and their key functionality has been tested successfully.





screenshots/
│
├── module-1/
│   ├── 01-create-expense.png
│   ├── 02-get-all-expenses.png
│   ├── 03-get-expense-by-id.png
│   ├── 04-update-expense.png
│   ├── 05-delete-expense.png
│   └── 06-validation-tests.png
│
├── module-2/
│   ├── 01-category-filter.png
│   ├── 02-start-date-filter.png
│   ├── 03-end-date-filter.png
│   ├── 04-date-range-filter.png
│   └── 05-invalid-date-validation.png
│
├── module-3/
│   ├── 01-monthly-summary.png
│   └── 02-category-summary.png
│
└── module-4/
    ├── 01-create-monthly-budget.png
    ├── 02-get-budget-status.png
    ├── 03-update-monthly-budget.png
    └── 04-budget-exceeded-alert.png

