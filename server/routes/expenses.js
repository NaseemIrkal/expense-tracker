const express = require("express");
const mongoose = require("mongoose");
const Expense = require("../models/Expense");
const auth = require("../middleware/auth");

const router = express.Router();
router.use(auth);

const pick = (body) => {
  const { title, amount, category, type, date, note } = body;
  const out = { title, amount, category, type, date, note };
  Object.keys(out).forEach((k) => out[k] === undefined && delete out[k]);
  return out;
};

// GET /api/expenses?category=&type=&from=&to=&search=
router.get("/", async (req, res, next) => {
  try {
    const { category, type, from, to, search } = req.query;
    const filter = { user: req.userId };
    if (category && category !== "All") filter.category = category;
    if (type && type !== "all") filter.type = type;
    if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = new Date(from);
      if (to) {
        const end = new Date(to);
        end.setHours(23, 59, 59, 999);
        filter.date.$lte = end;
      }
    }
    if (search) filter.title = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };

    const expenses = await Expense.find(filter).sort({ date: -1, createdAt: -1 });
    res.json(expenses);
  } catch (err) {
    next(err);
  }
});

// GET /api/expenses/summary - totals + category breakdown + last 6 months
router.get("/summary", async (req, res, next) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.userId);

    const totals = await Expense.aggregate([
      { $match: { user: userId } },
      { $group: { _id: "$type", total: { $sum: "$amount" } } },
    ]);
    const income = totals.find((t) => t._id === "income")?.total || 0;
    const expense = totals.find((t) => t._id === "expense")?.total || 0;

    const byCategory = await Expense.aggregate([
      { $match: { user: userId, type: "expense" } },
      { $group: { _id: "$category", total: { $sum: "$amount" } } },
      { $sort: { total: -1 } },
    ]);

    const since = new Date();
    since.setMonth(since.getMonth() - 5);
    since.setDate(1);
    since.setHours(0, 0, 0, 0);

    const monthly = await Expense.aggregate([
      { $match: { user: userId, type: "expense", date: { $gte: since } } },
      {
        $group: {
          _id: { y: { $year: "$date" }, m: { $month: "$date" } },
          total: { $sum: "$amount" },
        },
      },
      { $sort: { "_id.y": 1, "_id.m": 1 } },
    ]);

    res.json({
      income,
      expense,
      balance: income - expense,
      byCategory: byCategory.map((c) => ({ category: c._id, total: c.total })),
      monthly: monthly.map((m) => ({ year: m._id.y, month: m._id.m, total: m.total })),
    });
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const data = pick(req.body);
    if (!data.title || !data.amount)
      return res.status(400).json({ message: "Title and amount are required" });
    const expense = await Expense.create({ ...data, user: req.userId });
    res.status(201).json(expense);
  } catch (err) {
    if (err.name === "ValidationError") return res.status(400).json({ message: err.message });
    next(err);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      pick(req.body),
      { new: true, runValidators: true }
    );
    if (!expense) return res.status(404).json({ message: "Expense not found" });
    res.json(expense);
  } catch (err) {
    if (err.name === "ValidationError" || err.name === "CastError")
      return res.status(400).json({ message: err.message });
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const expense = await Expense.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!expense) return res.status(404).json({ message: "Expense not found" });
    res.json({ message: "Deleted" });
  } catch (err) {
    if (err.name === "CastError") return res.status(400).json({ message: "Invalid id" });
    next(err);
  }
});

module.exports = router;
