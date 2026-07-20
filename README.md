# Expense Tracker API

A simple REST API for tracking personal expenses, built with Node.js and Express, using file-based JSON storage (no database setup required).

## Features
- Create, read, update, and delete expenses
- Filter expenses by category
- Get spending totals grouped by category (`/expenses/summary`)
- Input validation with clear error messages
- Tested with Node's built-in test runner (no extra test dependencies)

## Requirements
- Node.js 18+ (uses the built-in `fetch` and `node:test`)

## Installation
```bash
git clone https://github.com/<your-username>/expense-tracker-api.git
cd expense-tracker-api
npm install
```

## Running the server
```bash
npm start
# Server runs at http://localhost:3000
```

## API Endpoints

| Method | Endpoint            | Description                          |
|--------|---------------------|---------------------------------------|
| GET    | `/expenses`          | List all expenses (`?category=` optional) |
| GET    | `/expenses/summary`  | Totals grouped by category           |
| GET    | `/expenses/:id`      | Get a single expense                 |
| POST   | `/expenses`          | Create an expense                    |
| PATCH  | `/expenses/:id`      | Update an expense                    |
| DELETE | `/expenses/:id`      | Delete an expense                    |

### Example: create an expense
```bash
curl -X POST http://localhost:3000/expenses \
  -H "Content-Type: application/json" \
  -d '{"description": "Coffee", "amount": 4.5, "category": "food"}'
```

## Running Tests
```bash
npm test
```

## Project Structure
```
expense-tracker-api/
├── server.js               # Express app entry point
├── routes/
│   └── expenses.js         # Route handlers
├── models/
│   └── expense.js          # Data access layer (JSON file storage)
├── tests/
│   └── expenses.test.js
├── data/                    # Created automatically at runtime (gitignored)
├── package.json
├── .gitignore
├── LICENSE
└── README.md
```

## License
MIT
