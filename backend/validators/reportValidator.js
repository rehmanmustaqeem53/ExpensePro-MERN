
import { query } from "express-validator";

const reportValidator = [
  query("startDate")
    .optional()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage("Start date must use YYYY-MM-DD format")
    .isISO8601({ strict: true })
    .withMessage("Invalid start date"),

  query("endDate")
    .optional()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage("End date must use YYYY-MM-DD format")
    .isISO8601({ strict: true })
    .withMessage("Invalid end date"),

  query("type")
    .optional()
    .isIn(["income", "expense"])
    .withMessage("Type must be income or expense"),

  query("category")
    .optional()
    .isMongoId()
    .withMessage("Invalid category ID"),
];

export default reportValidator;
