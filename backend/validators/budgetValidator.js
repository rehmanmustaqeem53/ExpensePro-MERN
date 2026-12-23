
import { body } from "express-validator";

// Validate budget creation
const createBudgetValidator = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Budget name is required")
    .isLength({ min: 2, max: 100 })
    .withMessage("Budget name must be between 2 and 100 characters"),

  body("amount")
    .notEmpty()
    .withMessage("Budget amount is required")
    .isFloat({ gt: 0 })
    .withMessage("Budget amount must be greater than zero")
    .toFloat(),

  body("period")
    .notEmpty()
    .withMessage("Budget period is required")
    .isIn(["weekly", "monthly", "quarterly", "yearly", "custom"])
    .withMessage("Invalid budget period"),

  body("startDate")
    .notEmpty()
    .withMessage("Start date is required")
    .isISO8601({ strict: true })
    .withMessage("Invalid start date"),

  body("endDate")
    .notEmpty()
    .withMessage("End date is required")
    .isISO8601({ strict: true })
    .withMessage("Invalid end date"),

  body("alertThreshold")
    .optional()
    .isFloat({ min: 1, max: 100 })
    .withMessage("Alert threshold must be between 1 and 100")
    .toFloat(),

  body("category")
    .optional({ values: "falsy" })
    .isMongoId()
    .withMessage("Invalid category ID"),
];

// Validate budget updates
const updateBudgetValidator = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Budget name must be between 2 and 100 characters"),

  body("amount")
    .optional()
    .isFloat({ gt: 0 })
    .withMessage("Budget amount must be greater than zero")
    .toFloat(),

  body("period")
    .optional()
    .isIn(["weekly", "monthly", "quarterly", "yearly", "custom"])
    .withMessage("Invalid budget period"),

  body("startDate")
    .optional()
    .isISO8601({ strict: true })
    .withMessage("Invalid start date"),

  body("endDate")
    .optional()
    .isISO8601({ strict: true })
    .withMessage("Invalid end date"),

  body("alertThreshold")
    .optional()
    .isFloat({ min: 1, max: 100 })
    .withMessage("Alert threshold must be between 1 and 100")
    .toFloat(),

  body("category")
    .optional({ values: "falsy" })
    .isMongoId()
    .withMessage("Invalid category ID"),

  body("isActive")
    .optional()
    .isBoolean()
    .withMessage("isActive must be true or false")
    .toBoolean(),
];

export {
  createBudgetValidator,
  updateBudgetValidator,
};
