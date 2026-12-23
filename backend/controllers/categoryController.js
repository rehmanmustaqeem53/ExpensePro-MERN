
import Category from "../models/Category.js";
import Transaction from "../models/Transaction.js";
import Budget from "../models/Budget.js";

// Create category
const createCategory = async (req, res) => {
  const { name, type, icon, color } = req.body;

  const category = await Category.create({
    user: req.user._id,
    name,
    type,
    icon,
    color,
  });

  return res.status(201).json({
    success: true,
    message: "Category created successfully",
    category,
  });
};

// Get all categories
const getCategories = async (req, res) => {
  const categories = await Category.find({
    user: req.user._id,
  }).sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    count: categories.length,
    categories,
  });
};

// Get single category
const getCategoryById = async (req, res) => {
  const category = await Category.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!category) {
    return res.status(404).json({
      success: false,
      message: "Category not found",
    });
  }

  return res.status(200).json({
    success: true,
    category,
  });
};

// Update category
const updateCategory = async (req, res) => {
  const { name, type, icon, color } = req.body;

  const category = await Category.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!category) {
    return res.status(404).json({
      success: false,
      message: "Category not found",
    });
  }

  if (category.isDefault) {
    return res.status(403).json({
      success: false,
      message: "Default categories cannot be modified",
    });
  }

  // Update only provided fields
  if (name !== undefined) category.name = name;
  if (type !== undefined) category.type = type;
  if (icon !== undefined) category.icon = icon;
  if (color !== undefined) category.color = color;

  await category.save();

  return res.status(200).json({
    success: true,
    message: "Category updated successfully",
    category,
  });
};

// Delete category
const deleteCategory = async (req, res) => {
  const category = await Category.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!category) {
    return res.status(404).json({
      success: false,
      message: "Category not found",
    });
  }

  if (category.isDefault) {
    return res.status(403).json({
      success: false,
      message: "Default categories cannot be deleted",
    });
  }

  // Check whether category is used by transactions
  const transactionExists = await Transaction.exists({
    user: req.user._id,
    category: category._id,
  });

  if (transactionExists) {
    return res.status(409).json({
      success: false,
      message: "Cannot delete a category that has transactions",
    });
  }

  // Check whether category is used by budgets
  const budgetExists = await Budget.exists({
    user: req.user._id,
    category: category._id,
  });

  if (budgetExists) {
    return res.status(409).json({
      success: false,
      message: "Cannot delete a category that has budgets",
    });
  }

  await category.deleteOne();

  return res.status(200).json({
    success: true,
    message: "Category deleted successfully",
  });
};

export {
  createCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
};
