
import mongoose from "mongoose";

import Transaction from "../models/Transaction.js";
import Category from "../models/Category.js";

// Generate financial report
const getFinancialReport = async (req, res) => {
  const { startDate, endDate, type, category } = req.query;

  // Validate transaction type
  if (type && !["income", "expense"].includes(type)) {
    return res.status(400).json({
      success: false,
      message: "Type must be income or expense",
    });
  }

  // Validate date format (YYYY-MM-DD)
  const isValidDate = (value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return false;
    }

    const date = new Date(`${value}T00:00:00.000Z`);

    return (
      !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value
    );
  };

  if (startDate && !isValidDate(startDate)) {
    return res.status(400).json({
      success: false,
      message: "Invalid startDate. Use YYYY-MM-DD format",
    });
  }

  if (endDate && !isValidDate(endDate)) {
    return res.status(400).json({
      success: false,
      message: "Invalid endDate. Use YYYY-MM-DD format",
    });
  }

  // Determine report date range
  const now = new Date();

  const today = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate()
    )
  );

  let start;
  let selectedEnd;

  if (startDate) {
    start = new Date(`${startDate}T00:00:00.000Z`);
  } else if (endDate) {
    const endDateValue = new Date(
      `${endDate}T00:00:00.000Z`
    );

    start = new Date(
      Date.UTC(
        endDateValue.getUTCFullYear(),
        endDateValue.getUTCMonth(),
        1
      )
    );
  } else {
    // Default: first day of current month
    start = new Date(
      Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        1
      )
    );
  }

  if (endDate) {
    selectedEnd = new Date(
      `${endDate}T00:00:00.000Z`
    );
  } else {
    // Default: today
    selectedEnd = today;
  }

  // Validate date range
  if (selectedEnd < start) {
    return res.status(400).json({
      success: false,
      message: "endDate must be on or after startDate",
    });
  }

  // Add one day to include the complete selected end date
  const exclusiveEnd = new Date(selectedEnd);
  exclusiveEnd.setUTCDate(exclusiveEnd.getUTCDate() + 1);

  // Validate category ID and ownership
  if (category) {
    if (!mongoose.isValidObjectId(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
    }

    const categoryExists = await Category.findOne({
      _id: category,
      user: req.user._id,
    });

    if (!categoryExists) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }
  }

  // Build report filters
  const match = {
    user: req.user._id,
    date: {
      $gte: start,
      $lt: exclusiveEnd,
    },
  };

  if (type) {
    match.type = type;
  }

  if (category) {
    match.category = new mongoose.Types.ObjectId(category);
  }

  // Run report calculations in parallel
  const [
    summary,
    categoryBreakdown,
    dailyTrend,
    transactions,
  ] = await Promise.all([
    // Income and expense totals
    Transaction.aggregate([
      { $match: match },
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
    ]),

    // Expense totals grouped by category
    Transaction.aggregate([
      {
        $match: {
          ...match,
          type: "expense",
        },
      },
      {
        $group: {
          _id: "$category",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "categories",
          localField: "_id",
          foreignField: "_id",
          as: "category",
        },
      },
      { $unwind: "$category" },
      {
        $project: {
          _id: 0,
          categoryId: "$category._id",
          name: "$category.name",
          icon: "$category.icon",
          color: "$category.color",
          total: 1,
          count: 1,
        },
      },
      { $sort: { total: -1 } },
    ]),

    // Daily income and expense trend
    Transaction.aggregate([
      { $match: match },
      {
        $group: {
          _id: {
            date: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$date",
                timezone: "UTC",
              },
            },
            type: "$type",
          },
          total: { $sum: "$amount" },
        },
      },
      { $sort: { "_id.date": 1 } },
    ]),

    // Matching transaction history
    Transaction.find(match)
      .populate("category", "name icon color type")
      .sort({ date: -1, createdAt: -1 })
      .limit(500),
  ]);

  // Extract income totals
  const incomeSummary = summary.find(
    (item) => item._id === "income"
  );

  // Extract expense totals
  const expenseSummary = summary.find(
    (item) => item._id === "expense"
  );

  const totalIncome = incomeSummary?.total || 0;
  const totalExpenses = expenseSummary?.total || 0;

  const incomeCount = incomeSummary?.count || 0;
  const expenseCount = expenseSummary?.count || 0;

  const totalTransactions = incomeCount + expenseCount;

  // Send report response
  return res.status(200).json({
    success: true,

    filters: {
      startDate: start.toISOString().slice(0, 10),
      endDate: selectedEnd.toISOString().slice(0, 10),
      type: type || "all",
      category: category || "all",
    },

    summary: {
      totalIncome,
      totalExpenses,
      balance: totalIncome - totalExpenses,
      totalTransactions,
      incomeCount,
      expenseCount,
    },

    categoryBreakdown,
    dailyTrend,

    transactionCount: totalTransactions,

    transactions,

    // True when matching records exceed the returned limit
    transactionsLimited: totalTransactions > 500,
  });
};

export { getFinancialReport };
