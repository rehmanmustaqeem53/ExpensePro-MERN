
import express from "express";

import {
  createCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
} from "../controllers/categoryController.js";

import { protect } from "../middleware/authMiddleware.js";

import {
  createCategoryValidator,
  updateCategoryValidator,
} from "../validators/categoryValidator.js";

import { validateRequest } from "../validators/authValidator.js";

import validateMongoId from "../validators/commonValidator.js";

const router = express.Router();

// All category routes require authentication
router.use(protect);

// Create a category
router.post(
  "/",
  createCategoryValidator,
  validateRequest,
  createCategory
);

// Get all categories
router.get("/", getCategories);

// Get one category
router.get(
  "/:id",
  validateMongoId,
  validateRequest,
  getCategoryById
);

// Update a category
router.put(
  "/:id",
  validateMongoId,
  updateCategoryValidator,
  validateRequest,
  updateCategory
);

// Delete a category
router.delete(
  "/:id",
  validateMongoId,
  validateRequest,
  deleteCategory
);

export default router;
