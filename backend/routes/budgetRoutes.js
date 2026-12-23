
import express from "express";

import {
  createBudget,
  getBudgets,
  getBudgetById,
  updateBudget,
  deleteBudget,
} from "../controllers/budgetController.js";

import { protect } from "../middleware/authMiddleware.js";

import {
  createBudgetValidator,
  updateBudgetValidator,
} from "../validators/budgetValidator.js";

import { validateRequest } from "../validators/authValidator.js";

import validateMongoId from "../validators/commonValidator.js";

const router = express.Router();

// All budget routes require authentication
router.use(protect);

// Create budget
router.post(
  "/",
  createBudgetValidator,
  validateRequest,
  createBudget
);

// Get all budgets
router.get("/", getBudgets);

// Get single budget
router.get(
  "/:id",
  validateMongoId,
  validateRequest,
  getBudgetById
);

// Update budget
router.put(
  "/:id",
  validateMongoId,
  updateBudgetValidator,
  validateRequest,
  updateBudget
);

// Delete budget
router.delete(
  "/:id",
  validateMongoId,
  validateRequest,
  deleteBudget
);

export default router;
