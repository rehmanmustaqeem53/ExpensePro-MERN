
import express from "express";

import {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
} from "../controllers/transactionController.js";

import { protect } from "../middleware/authMiddleware.js";

import {
  createTransactionValidator,
  updateTransactionValidator,
} from "../validators/transactionValidator.js";

import { validateRequest } from "../validators/authValidator.js";

import validateMongoId from "../validators/commonValidator.js";

const router = express.Router();

// All transaction routes require authentication
router.use(protect);

// Create transaction
router.post(
  "/",
  createTransactionValidator,
  validateRequest,
  createTransaction
);

// Get all transactions
router.get("/", getTransactions);

// Get single transaction
router.get(
  "/:id",
  validateMongoId,
  validateRequest,
  getTransactionById
);

// Update transaction
router.put(
  "/:id",
  validateMongoId,
  updateTransactionValidator,
  validateRequest,
  updateTransaction
);

// Delete transaction
router.delete(
  "/:id",
  validateMongoId,
  validateRequest,
  deleteTransaction
);

export default router;
