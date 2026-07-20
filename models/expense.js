const fs = require("fs");
const path = require("path");

class ExpenseStore {
  constructor(filePath = path.join(__dirname, "..", "data", "expenses.json")) {
    this.filePath = filePath;
    this._ensureFile();
  }

  _ensureFile() {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify({ nextId: 1, expenses: [] }, null, 2));
    }
  }

  _read() {
    const raw = fs.readFileSync(this.filePath, "utf-8");
    try {
      return JSON.parse(raw);
    } catch {
      return { nextId: 1, expenses: [] };
    }
  }

  _write(data) {
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
  }

  getAll({ category } = {}) {
    const { expenses } = this._read();
    if (category) {
      return expenses.filter((e) => e.category.toLowerCase() === category.toLowerCase());
    }
    return expenses;
  }

  getById(id) {
    const { expenses } = this._read();
    return expenses.find((e) => e.id === id) || null;
  }

  create({ description, amount, category }) {
    const data = this._read();
    const expense = {
      id: data.nextId,
      description,
      amount,
      category: category || "uncategorized",
      createdAt: new Date().toISOString(),
    };
    data.expenses.push(expense);
    data.nextId += 1;
    this._write(data);
    return expense;
  }

  update(id, updates) {
    const data = this._read();
    const idx = data.expenses.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    data.expenses[idx] = { ...data.expenses[idx], ...updates };
    this._write(data);
    return data.expenses[idx];
  }

  delete(id) {
    const data = this._read();
    const before = data.expenses.length;
    data.expenses = data.expenses.filter((e) => e.id !== id);
    const deleted = data.expenses.length < before;
    if (deleted) this._write(data);
    return deleted;
  }

  totalsByCategory() {
    const { expenses } = this._read();
    return expenses.reduce((totals, e) => {
      totals[e.category] = (totals[e.category] || 0) + e.amount;
      return totals;
    }, {});
  }
}

module.exports = ExpenseStore;
