
import express from "express";

import { protect } from "../middleware/authMiddleware.js";
import { getFinancialReport } from "../controllers/reportController.js";

import reportValidator from "../validators/reportValidator.js";
import { validateRequest } from "../validators/authValidator.js";

const router = express.Router();

// All report routes require authentication.
router.use(protect);

// GET /api/reports
router.get(
  "/",
  reportValidator,
  validateRequest,
  getFinancialReport
);

export default router;
