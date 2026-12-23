
import { body } from "express-validator";

// Validate transaction creation
const createTransactionValidator = [
  body("category")
    .notEmpty()
    .withMessage("Category is required")
    .isMongoId()
    .withMessage("Invalid category ID"),

  body("type")
    .notEmpty()
    .withMessage("Transaction type is required")
    .isIn(["income", "expense"])
    .withMessage("Type must be income or expense"),

  body("title")
    .trim()
    .notEmpty()
    .withMessage("Title is required")
    .isLength({ min: 2, max: 100 })
    .withMessage("Title must be between 2 and 100 characters"),

  body("amount")
    .notEmpty()
    .withMessage("Amount is required")
    .isFloat({ gt: 0 })
    .withMessage("Amount must be greater than zero")
    .toFloat(),

  body("description")
    .optional()
    .isString()
    .withMessage("Description must be text")
    .isLength({ max: 500 })
    .withMessage("Description cannot exceed 500 characters"),

  body("date")
    .optional()
    .isISO8601({ strict: true })
    .withMessage("Please provide a valid date"),

  body("paymentMethod")
    .optional()
    .isIn([
      "cash",
      "debit_card",
      "credit_card",
      "bank_transfer",
      "mobile_wallet",
      "other",
    ])
    .withMessage("Invalid payment method"),
];

// Validate transaction updates
const updateTransactionValidator = [
  body("category")
    .optional()
    .isMongoId()
    .withMessage("Invalid category ID"),

  body("type")
    .optional()
    .isIn(["income", "expense"])
    .withMessage("Type must be income or expense"),

  body("title")
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Title must be between 2 and 100 characters"),

  body("amount")
    .optional()
    .isFloat({ gt: 0 })
    .withMessage("Amount must be greater than zero")
    .toFloat(),

  body("description")
    .optional()
    .isString()
    .isLength({ max: 500 })
    .withMessage("Description cannot exceed 500 characters"),

  body("date")
    .optional()
    .isISO8601({ strict: true })
    .withMessage("Please provide a valid date"),

  body("paymentMethod")
    .optional()
    .isIn([
      "cash",
      "debit_card",
      "credit_card",
      "bank_transfer",
      "mobile_wallet",
      "other",
    ])
    .withMessage("Invalid payment method"),
];

export {
  createTransactionValidator,
  updateTransactionValidator,
};
