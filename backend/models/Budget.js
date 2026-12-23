
import mongoose from "mongoose";

const budgetSchema = new mongoose.Schema(
  {
    // User who owns this budget
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Optional category-specific budget
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    },

    // Budget name
    name: {
      type: String,
      required: [true, "Budget name is required"],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    // Maximum spending limit
    amount: {
      type: Number,
      required: [true, "Budget amount is required"],
      min: [0.01, "Budget amount must be greater than zero"],
    },

    // Budget period
    period: {
      type: String,
      enum: [
        "weekly",
        "monthly",
        "quarterly",
        "yearly",
        "custom",
      ],
      required: [true, "Budget period is required"],
    },

    // Budget starting date
    startDate: {
      type: Date,
      required: [true, "Budget start date is required"],
    },

    // Budget ending date
    endDate: {
      type: Date,
      required: [true, "Budget end date is required"],
    },

    // Percentage at which notification should be generated
    alertThreshold: {
      type: Number,
      min: 1,
      max: 100,
      default: 80,
    },

    // Budget active status
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Validate budget date range
budgetSchema.pre("validate", function () {
  if (
    this.startDate &&
    this.endDate &&
    this.endDate <= this.startDate
  ) {
    this.invalidate(
      "endDate",
      "Budget end date must be after start date"
    );
  }
});

// Improve budget queries by user and period
budgetSchema.index({
  user: 1,
  startDate: -1,
  endDate: -1,
});

// Improve category-specific budget queries
budgetSchema.index({
  user: 1,
  category: 1,
  isActive: 1,
});

const Budget = mongoose.model("Budget", budgetSchema);

export default Budget;
