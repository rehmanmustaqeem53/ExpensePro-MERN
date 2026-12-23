
import Budget from "../models/Budget.js";
import Category from "../models/Category.js";
import Notification from "../models/Notification.js";

import { checkBudgetAlerts } from "../services/budgetAlertService.js";

// Helper: Recalculate budget alerts safely
const runBudgetAlerts = async (userId) => {
  try {
    await checkBudgetAlerts(userId);
  } catch (error) {
    console.error("Budget alert error:", error.message);
  }
};

// Create budget
const createBudget = async (req, res) => {
  const {
    category,
    name,
    amount,
    period,
    startDate,
    endDate,
    alertThreshold,
  } = req.body;

  // Validate category ownership and type
  if (category) {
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

    if (categoryExists.type !== "expense") {
      return res.status(400).json({
        success: false,
        message: "Budgets can only use expense categories",
      });
    }
  }

  // Create budget
  const budget = await Budget.create({
    user: req.user._id,
    category: category || null,
    name,
    amount,
    period,
    startDate,
    endDate,
    alertThreshold,
  });

  // Check spending against the new budget
  await runBudgetAlerts(req.user._id);

  return res.status(201).json({
    success: true,
    message: "Budget created successfully",
    budget,
  });
};

// Get all budgets
const getBudgets = async (req, res) => {
  const budgets = await Budget.find({
    user: req.user._id,
  })
    .populate("category", "name icon color")
    .sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    count: budgets.length,
    budgets,
  });
};

// Get single budget
const getBudgetById = async (req, res) => {
  const budget = await Budget.findOne({
    _id: req.params.id,
    user: req.user._id,
  }).populate("category", "name icon color");

  if (!budget) {
    return res.status(404).json({
      success: false,
      message: "Budget not found",
    });
  }

  return res.status(200).json({
    success: true,
    budget,
  });
};

// Update budget
const updateBudget = async (req, res) => {
  const {
    category,
    name,
    amount,
    period,
    startDate,
    endDate,
    alertThreshold,
    isActive,
  } = req.body;

  const budget = await Budget.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!budget) {
    return res.status(404).json({
      success: false,
      message: "Budget not found",
    });
  }

  // Determine final category
  const finalCategory =
    category !== undefined ? category : budget.category;

  if (finalCategory) {
    const categoryExists = await Category.findOne({
      _id: finalCategory,
      user: req.user._id,
    });

    if (!categoryExists) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    if (categoryExists.type !== "expense") {
      return res.status(400).json({
        success: false,
        message: "Budgets can only use expense categories",
      });
    }
  }

  // Update only provided fields
  if (category !== undefined) budget.category = category || null;
  if (name !== undefined) budget.name = name;
  if (amount !== undefined) budget.amount = amount;
  if (period !== undefined) budget.period = period;
  if (startDate !== undefined) budget.startDate = startDate;
  if (endDate !== undefined) budget.endDate = endDate;

  if (alertThreshold !== undefined) {
    budget.alertThreshold = alertThreshold;
  }

  if (isActive !== undefined) {
    budget.isActive = isActive;
  }

  // Save and run schema validation
  await budget.save();

  // If budget is deactivated, remove its active alerts
  if (!budget.isActive) {
    await Notification.deleteMany({
      user: req.user._id,
      relatedBudget: budget._id,
      type: {
        $in: ["budget_warning", "budget_exceeded"],
      },
    });
  } else {
    // Recalculate alerts after budget update
    await runBudgetAlerts(req.user._id);
  }

  return res.status(200).json({
    success: true,
    message: "Budget updated successfully",
    budget,
  });
};

// Delete budget
const deleteBudget = async (req, res) => {
  const budget = await Budget.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!budget) {
    return res.status(404).json({
      success: false,
      message: "Budget not found",
    });
  }

  // Delete associated notifications
  await Notification.deleteMany({
    user: req.user._id,
    relatedBudget: budget._id,
  });

  // Delete budget
  await budget.deleteOne();

  return res.status(200).json({
    success: true,
    message: "Budget deleted successfully",
  });
};

export {
  createBudget,
  getBudgets,
  getBudgetById,
  updateBudget,
  deleteBudget,
};
