
import { body } from "express-validator";

// Validate category creation
const createCategoryValidator = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Category name is required")
    .isLength({ min: 2, max: 50 })
    .withMessage("Category name must be between 2 and 50 characters"),

  body("type")
    .notEmpty()
    .withMessage("Category type is required")
    .isIn(["income", "expense"])
    .withMessage("Category type must be income or expense"),

  body("icon")
    .optional()
    .isString()
    .withMessage("Icon must be a string")
    .isLength({ max: 50 })
    .withMessage("Icon cannot exceed 50 characters"),

  body("color")
    .optional()
    .isString()
    .withMessage("Color must be a string")
    .isLength({ max: 30 })
    .withMessage("Color cannot exceed 30 characters"),
];

// Validate category updates
const updateCategoryValidator = [
  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Category name cannot be empty")
    .isLength({ min: 2, max: 50 })
    .withMessage("Category name must be between 2 and 50 characters"),

  body("type")
    .optional()
    .isIn(["income", "expense"])
    .withMessage("Category type must be income or expense"),

  body("icon")
    .optional()
    .isString()
    .withMessage("Icon must be a string")
    .isLength({ max: 50 })
    .withMessage("Icon cannot exceed 50 characters"),

  body("color")
    .optional()
    .isString()
    .withMessage("Color must be a string")
    .isLength({ max: 30 })
    .withMessage("Color cannot exceed 30 characters"),
];

export {
  createCategoryValidator,
  updateCategoryValidator,
};
