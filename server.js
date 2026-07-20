const express = require("express");
const createExpenseRouter = require("./routes/expenses");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "Expense Tracker API",
    endpoints: {
      "GET /expenses": "List all expenses (optional ?category=)",
      "GET /expenses/summary": "Totals grouped by category",
      "GET /expenses/:id": "Get a single expense",
      "POST /expenses": "Create an expense { description, amount, category }",
      "PATCH /expenses/:id": "Update an expense",
      "DELETE /expenses/:id": "Delete an expense",
    },
  });
});

app.use("/expenses", createExpenseRouter());

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

// Central error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Expense Tracker API running at http://localhost:${PORT}`);
  });
}

module.exports = app;
