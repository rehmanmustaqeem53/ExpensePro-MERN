
import express from "express";

import {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  changePassword,
} from "../controllers/authController.js";

import { getCsrfToken } from "../controllers/csrfController.js";

import { protect } from "../middleware/authMiddleware.js";

import {
  registerValidator,
  loginValidator,
  updateProfileValidator,
  changePasswordValidator,
  validateRequest,
} from "../validators/authValidator.js";

import {
  registerLimiter,
  loginLimiter,
} from "../middleware/authRateLimit.js";

const router = express.Router();

// Generate CSRF token
router.get("/csrf-token", getCsrfToken);

// Register user
router.post(
  "/register",
  registerLimiter,
  registerValidator,
  validateRequest,
  register
);

// Login user
router.post(
  "/login",
  loginLimiter,
  loginValidator,
  validateRequest,
  login
);

// Logout authenticated user
router.post("/logout", protect, logout);

// Get current authenticated user
router.get("/me", protect, getMe);

// Update authenticated user's profile
router.put(
  "/profile",
  protect,
  updateProfileValidator,
  validateRequest,
  updateProfile
);

// Change authenticated user's password
router.put(
  "/change-password",
  protect,
  changePasswordValidator,
  validateRequest,
  changePassword
);

export default router;
