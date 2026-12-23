
import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    // User who owns this category
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Category name
    name: {
      type: String,
      required: [true, "Category name is required"],
      trim: true,
      minlength: 2,
      maxlength: 50,
    },

    // Income or expense category
    type: {
      type: String,
      enum: ["income", "expense"],
      required: [true, "Category type is required"],
    },

    // Icon identifier used by frontend
    icon: {
      type: String,
      default: "circle",
      trim: true,
    },

    // Category display color
    color: {
      type: String,
      default: "#64748b",
      match: [/^#[0-9A-Fa-f]{6}$/, "Please provide a valid hex color"],
    },

    // Identifies preset categories
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate category names for the same user and type
categorySchema.index(
  { user: 1, name: 1, type: 1 },
  { unique: true }
);

const Category = mongoose.model("Category", categorySchema);

export default Category;
