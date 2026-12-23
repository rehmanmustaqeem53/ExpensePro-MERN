
import { param } from "express-validator";

// Validate MongoDB ObjectId in URL parameters
const validateMongoId = [
  param("id")
    .isMongoId()
    .withMessage("Invalid resource ID"),
];

export default validateMongoId;
