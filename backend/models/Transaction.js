
import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    // User who owns this transaction
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Category associated with this transaction
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Category is required"],
    },

    // Income or expense
    type: {
      type: String,
      enum: ["income", "expense"],
      required: [true, "Transaction type is required"],
    },

    // Transaction title
    title: {
      type: String,
      required: [true, "Transaction title is required"],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    // Transaction amount
    amount: {
      type: Number,
      required: [true, "Transaction amount is required"],
      min: [0.01, "Amount must be greater than zero"],
    },

    // Additional transaction details
    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    // Date when transaction occurred
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },

    // Payment method
    paymentMethod: {
      type: String,
      enum: [
        "cash",
        "debit_card",
        "credit_card",
        "bank_transfer",
        "mobile_wallet",
        "other",
      ],
      default: "cash",
    },
  },
  {
    timestamps: true,
  }
);

// Improve transaction queries by user and date
transactionSchema.index({ user: 1, date: -1 });

// Improve category-based transaction queries
transactionSchema.index({ user: 1, category: 1, date: -1 });

const Transaction = mongoose.model(
  "Transaction",
  transactionSchema
);

export default Transaction;
