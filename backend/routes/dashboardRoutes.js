
import express from "express";

import { getDashboardStats } from "../controllers/dashboardController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Dashboard requires authentication
router.use(protect);

// Get dashboard statistics
router.get("/stats", getDashboardStats);

export default router;
