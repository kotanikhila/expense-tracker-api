const express = require("express");
const ExpenseStore = require("../models/expense");

function createExpenseRouter(store = new ExpenseStore()) {
  const router = express.Router();

  // GET /expenses?category=food
  router.get("/", (req, res) => {
    const { category } = req.query;
    res.json(store.getAll({ category }));
  });

  // GET /expenses/summary — totals grouped by category
  router.get("/summary", (req, res) => {
    res.json(store.totalsByCategory());
  });

  // GET /expenses/:id
  router.get("/:id", (req, res) => {
    const expense = store.getById(Number(req.params.id));
    if (!expense) return res.status(404).json({ error: "Expense not found" });
    res.json(expense);
  });

  // POST /expenses
  router.post("/", (req, res) => {
    const { description, amount, category } = req.body;

    if (!description || typeof description !== "string") {
      return res.status(400).json({ error: "description is required and must be a string" });
    }
    if (amount === undefined || typeof amount !== "number" || amount <= 0) {
      return res.status(400).json({ error: "amount is required and must be a positive number" });
    }

    const expense = store.create({ description, amount, category });
    res.status(201).json(expense);
  });

  // PATCH /expenses/:id
  router.patch("/:id", (req, res) => {
    const updated = store.update(Number(req.params.id), req.body);
    if (!updated) return res.status(404).json({ error: "Expense not found" });
    res.json(updated);
  });

  // DELETE /expenses/:id
  router.delete("/:id", (req, res) => {
    const deleted = store.delete(Number(req.params.id));
    if (!deleted) return res.status(404).json({ error: "Expense not found" });
    res.status(204).send();
  });

  return router;
}

module.exports = createExpenseRouter;
