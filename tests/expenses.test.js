const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const express = require("express");
const ExpenseStore = require("../models/expense");
const createExpenseRouter = require("../routes/expenses");

function buildApp() {
  const tmpFile = path.join(os.tmpdir(), `expenses-test-${Date.now()}-${Math.random()}.json`);
  const store = new ExpenseStore(tmpFile);
  const app = express();
  app.use(express.json());
  app.use("/expenses", createExpenseRouter(store));
  return { app, tmpFile };
}

async function request(app, method, url, body) {
  // Minimal in-process request helper without needing supertest.
  const http = require("http");
  const server = app.listen(0);
  const { port } = server.address();
  try {
    const res = await fetch(`http://127.0.0.1:${port}${url}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }
    return { status: res.status, body: json };
  } finally {
    server.close();
  }
}

test("POST /expenses creates an expense", async () => {
  const { app, tmpFile } = buildApp();
  const res = await request(app, "POST", "/expenses", {
    description: "Coffee",
    amount: 4.5,
    category: "food",
  });
  assert.strictEqual(res.status, 201);
  assert.strictEqual(res.body.description, "Coffee");
  assert.strictEqual(res.body.amount, 4.5);
  fs.rmSync(tmpFile, { force: true });
});

test("POST /expenses rejects missing amount", async () => {
  const { app, tmpFile } = buildApp();
  const res = await request(app, "POST", "/expenses", { description: "Coffee" });
  assert.strictEqual(res.status, 400);
  fs.rmSync(tmpFile, { force: true });
});

test("GET /expenses lists created expenses", async () => {
  const { app, tmpFile } = buildApp();
  await request(app, "POST", "/expenses", { description: "Coffee", amount: 4.5 });
  await request(app, "POST", "/expenses", { description: "Lunch", amount: 12 });
  const res = await request(app, "GET", "/expenses");
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.length, 2);
  fs.rmSync(tmpFile, { force: true });
});

test("GET /expenses/summary totals by category", async () => {
  const { app, tmpFile } = buildApp();
  await request(app, "POST", "/expenses", { description: "Coffee", amount: 4.5, category: "food" });
  await request(app, "POST", "/expenses", { description: "Lunch", amount: 12, category: "food" });
  await request(app, "POST", "/expenses", { description: "Bus", amount: 3, category: "transport" });
  const res = await request(app, "GET", "/expenses/summary");
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.food, 16.5);
  assert.strictEqual(res.body.transport, 3);
  fs.rmSync(tmpFile, { force: true });
});

test("DELETE /expenses/:id removes an expense", async () => {
  const { app, tmpFile } = buildApp();
  const created = await request(app, "POST", "/expenses", { description: "Coffee", amount: 4.5 });
  const del = await request(app, "DELETE", `/expenses/${created.body.id}`);
  assert.strictEqual(del.status, 204);
  const getRes = await request(app, "GET", `/expenses/${created.body.id}`);
  assert.strictEqual(getRes.status, 404);
  fs.rmSync(tmpFile, { force: true });
});
