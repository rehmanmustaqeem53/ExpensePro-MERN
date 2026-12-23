
import Transaction from "../models/Transaction.js";
import Category from "../models/Category.js";

import { checkBudgetAlerts } from "../services/budgetAlertService.js";

// Helper: Check budget alerts without failing transaction operations
const runBudgetAlerts = async (userId) => {
  try {
    await checkBudgetAlerts(userId);
  } catch (error) {
    console.error("Budget alert error:", error.message);
  }
};

// Create transaction
const createTransaction = async (req, res) => {
  const {
    category,
    type,
    title,
    amount,
    description,
    date,
    paymentMethod,
  } = req.body;

  // Check whether category exists and belongs to logged-in user
  const categoryExists = await Category.findOne({
    _id: category,
    user: req.user._id,
  });

  if (!categoryExists) {
    return res.status(404).json({
      success: false,
      message: "Category not found",
    });
  }

  // Category type must match transaction type
  if (categoryExists.type !== type) {
    return res.status(400).json({
      success: false,
      message: "Transaction type must match category type",
    });
  }

  // Create transaction
  const transaction = await Transaction.create({
    user: req.user._id,
    category,
    type,
    title,
    amount,
    description,
    date,
    paymentMethod,
  });

  // Check budgets after creating transaction
  await runBudgetAlerts(req.user._id);

  return res.status(201).json({
    success: true,
    message: "Transaction created successfully",
    transaction,
  });
};

// Get all transactions
const getTransactions = async (req, res) => {
  const transactions = await Transaction.find({
    user: req.user._id,
  })
    .populate("category", "name icon color type")
    .sort({ date: -1 });

  return res.status(200).json({
    success: true,
    count: transactions.length,
    transactions,
  });
};

// Get single transaction
const getTransactionById = async (req, res) => {
  const transaction = await Transaction.findOne({
    _id: req.params.id,
    user: req.user._id,
  }).populate("category", "name icon color type");

  if (!transaction) {
    return res.status(404).json({
      success: false,
      message: "Transaction not found",
    });
  }

  return res.status(200).json({
    success: true,
    transaction,
  });
};

// Update transaction
const updateTransaction = async (req, res) => {
  const {
    category,
    type,
    title,
    amount,
    description,
    date,
    paymentMethod,
  } = req.body;

  const transaction = await Transaction.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!transaction) {
    return res.status(404).json({
      success: false,
      message: "Transaction not found",
    });
  }

  // Determine final category and type
  const finalCategoryId = category ?? transaction.category;
  const finalType = type ?? transaction.type;

  const categoryExists = await Category.findOne({
    _id: finalCategoryId,
    user: req.user._id,
  });

  if (!categoryExists) {
    return res.status(404).json({
      success: false,
      message: "Category not found",
    });
  }

  // Category type must match transaction type
  if (categoryExists.type !== finalType) {
    return res.status(400).json({
      success: false,
      message: "Transaction type must match category type",
    });
  }

  // Update only allowed fields
  if (category !== undefined) transaction.category = category;
  if (type !== undefined) transaction.type = type;
  if (title !== undefined) transaction.title = title;
  if (amount !== undefined) transaction.amount = amount;
  if (description !== undefined) transaction.description = description;
  if (date !== undefined) transaction.date = date;

  if (paymentMethod !== undefined) {
    transaction.paymentMethod = paymentMethod;
  }

  await transaction.save();

  // Recalculate budgets after updating transaction
  await runBudgetAlerts(req.user._id);

  return res.status(200).json({
    success: true,
    message: "Transaction updated successfully",
    transaction,
  });
};

// Delete transaction
const deleteTransaction = async (req, res) => {
  const transaction = await Transaction.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!transaction) {
    return res.status(404).json({
      success: false,
      message: "Transaction not found",
    });
  }

  await transaction.deleteOne();

  // Recalculate budgets after deleting transaction
  await runBudgetAlerts(req.user._id);

  return res.status(200).json({
    success: true,
    message: "Transaction deleted successfully",
  });
};

export {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
};
