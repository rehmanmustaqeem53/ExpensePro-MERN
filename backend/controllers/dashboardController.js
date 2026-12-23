
import Transaction from "../models/Transaction.js";

// Get dashboard statistics
const getDashboardStats = async (req, res) => {
  const userId = req.user._id;
  const now = new Date();

  // First day of current month (UTC)
  const currentMonthStart = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)
  );

  // First day of the month, six months ago
  const sixMonthsStart = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1)
  );

  // Run database queries in parallel
  const [
    overallStats,
    monthlyStats,
    totalTransactions,
    expenseByCategory,
    monthlyTrendData,
    recentTransactions,
  ] = await Promise.all([
    // 1. Calculate all-time income and expenses
    Transaction.aggregate([
      {
        $match: { user: userId },
      },
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" },
        },
      },
    ]),

    // 2. Calculate current month's income and expenses
    Transaction.aggregate([
      {
        $match: {
          user: userId,
          date: { $gte: currentMonthStart },
        },
      },
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" },
        },
      },
    ]),

    // 3. Count all transactions
    Transaction.countDocuments({ user: userId }),

    // 4. Current month's expense breakdown by category
    Transaction.aggregate([
      {
        $match: {
          user: userId,
          type: "expense",
          date: { $gte: currentMonthStart },
        },
      },
      {
        $group: {
          _id: "$category",
          total: { $sum: "$amount" },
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
      {
        $unwind: "$category",
      },
      {
        $project: {
          _id: 0,
          categoryId: "$category._id",
          name: "$category.name",
          icon: "$category.icon",
          color: "$category.color",
          total: 1,
        },
      },
      {
        $sort: { total: -1 },
      },
    ]),

    // 5. Calculate income and expenses for the last six months
    Transaction.aggregate([
      {
        $match: {
          user: userId,
          date: { $gte: sixMonthsStart },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$date" },
            month: { $month: "$date" },
            type: "$type",
          },
          total: { $sum: "$amount" },
        },
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1,
        },
      },
    ]),

    // 6. Get the five most recent transactions
    Transaction.find({ user: userId })
      .populate("category", "name icon color")
      .sort({ date: -1, createdAt: -1 })
      .limit(5),
  ]);

  // Convert all-time results into readable totals
  const totalIncome =
    overallStats.find((item) => item._id === "income")?.total || 0;

  const totalExpenses =
    overallStats.find((item) => item._id === "expense")?.total || 0;

  // Convert current-month results into readable totals
  const monthlyIncome =
    monthlyStats.find((item) => item._id === "income")?.total || 0;

  const monthlyExpenses =
    monthlyStats.find((item) => item._id === "expense")?.total || 0;

  // Prepare six-month chart data, including months with no transactions
  const monthlyTrend = [];

  for (let i = 0; i < 6; i++) {
    const monthDate = new Date(
      Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth() - 5 + i,
        1
      )
    );

    const year = monthDate.getUTCFullYear();
    const month = monthDate.getUTCMonth() + 1;

    const income =
      monthlyTrendData.find(
        (item) =>
          item._id.year === year &&
          item._id.month === month &&
          item._id.type === "income"
      )?.total || 0;

    const expenses =
      monthlyTrendData.find(
        (item) =>
          item._id.year === year &&
          item._id.month === month &&
          item._id.type === "expense"
      )?.total || 0;

    monthlyTrend.push({
      year,
      month,
      income,
      expenses,
    });
  }

  return res.status(200).json({
    success: true,
    statistics: {
      totalIncome,
      totalExpenses,
      balance: totalIncome - totalExpenses,
      totalTransactions,
      monthlyIncome,
      monthlyExpenses,
      monthlyBalance: monthlyIncome - monthlyExpenses,
    },
    expenseByCategory,
    monthlyTrend,
    recentTransactions,
  });
};

export { getDashboardStats };
