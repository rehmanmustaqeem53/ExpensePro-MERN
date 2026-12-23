
import { useEffect, useState } from "react";
import {
  FiTrendingUp,
  FiTrendingDown,
  FiDollarSign,
  FiActivity,
  FiRefreshCw,
  FiArrowUpRight,
  FiArrowDownRight,
  FiTarget,
} from "react-icons/fi";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import api from "../../services/api";

const COLORS = [
  "#6366F1",
  "#22C55E",
  "#F59E0B",
  "#EF4444",
  "#06B6D4",
  "#A855F7",
];

const formatCurrency = (amount = 0) =>
  new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

// Prepare dashboard data
const prepareDashboardData = (data) => ({
  stats: data.statistics || {},

  categoryData: Array.isArray(data.expenseByCategory)
    ? data.expenseByCategory
    : [],

  monthlyTrend: Array.isArray(data.monthlyTrend)
    ? data.monthlyTrend.map((item) => ({
        ...item,
        monthLabel: new Date(
          Date.UTC(item.year, item.month - 1, 1)
        ).toLocaleDateString("en-PK", {
          month: "short",
          year: "2-digit",
          timeZone: "UTC",
        }),
      }))
    : [],

  recentTransactions: Array.isArray(data.recentTransactions)
    ? data.recentTransactions
    : [],
});

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [categoryData, setCategoryData] = useState([]);
  const [monthlyTrend, setMonthlyTrend] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Update dashboard state after receiving API data
  const updateDashboard = (data) => {
    const prepared = prepareDashboardData(data);

    setStats(prepared.stats);
    setCategoryData(prepared.categoryData);
    setMonthlyTrend(prepared.monthlyTrend);
    setRecentTransactions(prepared.recentTransactions);
  };

  // Initial dashboard request
  useEffect(() => {
    let isMounted = true;

    api
      .get("/dashboard/stats")
      .then((response) => {
        if (!isMounted) return;

        updateDashboard(response.data);
        setError("");
      })
      .catch((err) => {
        if (!isMounted) return;

        setError(
          err.response?.data?.message ||
            "Unable to load dashboard statistics."
        );
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Manual dashboard refresh
  const fetchDashboard = async () => {
    try {
      setRefreshing(true);
      setError("");

      const response = await api.get("/dashboard/stats");

      updateDashboard(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to refresh dashboard statistics."
      );
    } finally {
      setRefreshing(false);
    }
  };

  // Loading screen
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <FiRefreshCw className="animate-spin text-3xl text-indigo-400" />

          <p className="text-sm text-gray-400">
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  // Error screen
  if (error && !stats) {
    return (
      <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-5">
        <p className="text-red-400">{error}</p>

        <button
          onClick={fetchDashboard}
          disabled={refreshing}
          className="mt-4 rounded-lg bg-red-500/20 px-4 py-2 text-sm text-red-300 transition hover:bg-red-500/30 disabled:opacity-50"
        >
          {refreshing ? "Retrying..." : "Try Again"}
        </button>
      </div>
    );
  }

  // Financial statistics
  const totalIncome = Number(stats?.totalIncome) || 0;
  const totalExpense = Number(stats?.totalExpenses) || 0;
  const balance = Number(stats?.balance) || 0;

  const monthlyIncome = Number(stats?.monthlyIncome) || 0;
  const monthlyExpense = Number(stats?.monthlyExpenses) || 0;
  const monthlyBalance = Number(stats?.monthlyBalance) || 0;

  const totalTransactions = Number(stats?.totalTransactions) || 0;

  // Calculate monthly savings rate
  const savingsRate =
    monthlyIncome > 0
      ? ((monthlyIncome - monthlyExpense) / monthlyIncome) * 100
      : 0;

  const cards = [
    {
      title: "Total Income",
      amount: totalIncome,
      icon: FiTrendingUp,
      color: "text-green-400",
      bg: "bg-green-500/10",
      description: "All recorded income",
    },
    {
      title: "Total Expenses",
      amount: totalExpense,
      icon: FiTrendingDown,
      color: "text-red-400",
      bg: "bg-red-500/10",
      description: "All recorded expenses",
    },
    {
      title: "Current Balance",
      amount: balance,
      icon: FiDollarSign,
      color: "text-indigo-400",
      bg: "bg-indigo-500/10",
      description: "Income minus expenses",
    },
    {
      title: "Monthly Income",
      amount: monthlyIncome,
      icon: FiArrowUpRight,
      color: "text-green-400",
      bg: "bg-green-500/10",
      description: "Income this month",
    },
    {
      title: "Monthly Expenses",
      amount: monthlyExpense,
      icon: FiArrowDownRight,
      color: "text-red-400",
      bg: "bg-red-500/10",
      description: "Expenses this month",
    },
    {
      title: "Monthly Balance",
      amount: monthlyBalance,
      icon: FiActivity,
      color: "text-cyan-400",
      bg: "bg-cyan-500/10",
      description: "This month's net balance",
    },
  ];

  return (
    <div className="space-y-8">

      {/* Page Heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Dashboard
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Welcome back! Here's your financial overview.
          </p>
        </div>

        <button
          onClick={fetchDashboard}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-700 bg-gray-900 px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:border-indigo-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          <FiRefreshCw
            className={refreshing ? "animate-spin" : ""}
          />

          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Error message */}
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-2xl border border-gray-800 bg-gray-900 p-5 transition duration-300 hover:-translate-y-1 hover:border-indigo-500/50"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm text-gray-400">
                    {card.title}
                  </p>

                  <h2 className="mt-3 break-words text-xl font-bold text-white sm:text-2xl">
                    {formatCurrency(card.amount)}
                  </h2>

                  <p className="mt-2 text-xs text-gray-500">
                    {card.description}
                  </p>
                </div>

                <div
                  className={`shrink-0 rounded-xl p-3 ${card.bg} ${card.color}`}
                >
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* Monthly Financial Trend */}
        <div className="rounded-2xl border border-gray-800 bg-gray-900 p-5 xl:col-span-2">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-white">
              Financial Overview
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Your monthly income and expenses
            </p>
          </div>

          <div className="h-72">
            {monthlyTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={monthlyTrend}
                  margin={{
                    top: 5,
                    right: 10,
                    left: 10,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#374151"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="monthLabel"
                    stroke="#9CA3AF"
                    tick={{ fontSize: 12 }}
                  />

                  <YAxis
                    stroke="#9CA3AF"
                    tick={{ fontSize: 11 }}
                    tickFormatter={(value) =>
                      value >= 1000
                        ? `${(value / 1000).toFixed(0)}k`
                        : value
                    }
                  />

                  <Tooltip
                    formatter={(value) => formatCurrency(value)}
                    contentStyle={{
                      backgroundColor: "#111827",
                      border: "1px solid #374151",
                      borderRadius: "10px",
                      color: "#fff",
                    }}
                  />

                  <Legend />

                  <Area
                    type="monotone"
                    dataKey="income"
                    name="Income"
                    stroke="#22C55E"
                    fill="#22C55E"
                    fillOpacity={0.12}
                    strokeWidth={2}
                    activeDot={{ r: 5 }}
                  />

                  <Area
                    type="monotone"
                    dataKey="expenses"
                    name="Expenses"
                    stroke="#EF4444"
                    fill="#EF4444"
                    fillOpacity={0.12}
                    strokeWidth={2}
                    activeDot={{ r: 5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-gray-500">
                No financial trend data available.
              </div>
            )}
          </div>
        </div>

        {/* Expense Breakdown */}
        <div className="rounded-2xl border border-gray-800 bg-gray-900 p-5">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-white">
              Expense Breakdown
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Spending by category
            </p>
          </div>

          <div className="h-64">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="total"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={85}
                    innerRadius={48}
                    paddingAngle={3}
                  >
                    {categoryData.map((item, index) => (
                      <Cell
                        key={item.categoryId || index}
                        fill={
                          item.color ||
                          COLORS[index % COLORS.length]
                        }
                      />
                    ))}
                  </Pie>

                  <Tooltip
                    formatter={(value) => formatCurrency(value)}
                    contentStyle={{
                      backgroundColor: "#111827",
                      border: "1px solid #374151",
                      borderRadius: "10px",
                      color: "#fff",
                    }}
                  />

                  <Legend
                    wrapperStyle={{
                      fontSize: "12px",
                      color: "#9CA3AF",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-gray-500">
                No expense categories available.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Financial Insights */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

        {/* Savings Rate */}
        <div className="rounded-2xl border border-gray-800 bg-gray-900 p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Monthly Savings Rate
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Based on this month's income and expenses
              </p>
            </div>

            <div className="rounded-xl bg-indigo-500/10 p-3 text-indigo-400">
              <FiTarget size={22} />
            </div>
          </div>

          <div className="mt-6">
            <div className="flex items-end justify-between">
              <h3 className="text-3xl font-bold text-white">
                {savingsRate.toFixed(1)}%
              </h3>

              <span className="text-sm text-gray-400">
                Savings rate
              </span>
            </div>

            <div className="mt-4 h-3 overflow-hidden rounded-full bg-gray-800">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  savingsRate >= 0
                    ? "bg-indigo-500"
                    : "bg-red-500"
                }`}
                style={{
                  width: `${Math.min(
                    Math.max(savingsRate, 0),
                    100
                  )}%`,
                }}
              />
            </div>

            <p className="mt-3 text-xs text-gray-500">
              {monthlyIncome === 0
                ? "Add income transactions to calculate your savings rate."
                : savingsRate >= 0
                ? "This is the percentage of your income remaining after expenses."
                : "Your expenses are currently higher than your income."}
            </p>
          </div>
        </div>

        {/* Transaction Summary */}
        <div className="rounded-2xl border border-gray-800 bg-gray-900 p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Transaction Summary
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Your recorded financial activity
              </p>
            </div>

            <div className="rounded-xl bg-cyan-500/10 p-3 text-cyan-400">
              <FiActivity size={22} />
            </div>
          </div>

          <div className="mt-6">
            <h3 className="text-3xl font-bold text-white">
              {totalTransactions}
            </h3>

            <p className="mt-2 text-sm text-gray-400">
              Total transactions recorded
            </p>

            <div className="mt-5 grid grid-cols-2 gap-4">
              <div className="rounded-xl bg-gray-800/60 p-3">
                <p className="text-xs text-gray-400">
                  Monthly Income
                </p>

                <p className="mt-2 text-sm font-semibold text-green-400">
                  {formatCurrency(monthlyIncome)}
                </p>
              </div>

              <div className="rounded-xl bg-gray-800/60 p-3">
                <p className="text-xs text-gray-400">
                  Monthly Expenses
                </p>

                <p className="mt-2 text-sm font-semibold text-red-400">
                  {formatCurrency(monthlyExpense)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="overflow-hidden rounded-2xl border border-gray-800 bg-gray-900">
        <div className="border-b border-gray-800 p-5">
          <h2 className="text-lg font-semibold text-white">
            Recent Transactions
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Your latest financial activity
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-800/50 text-xs uppercase text-gray-400">
              <tr>
                <th className="px-5 py-4">Title</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Amount</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-800">
              {recentTransactions.length > 0 ? (
                recentTransactions.map((transaction) => (
                  <tr
                    key={transaction._id}
                    className="transition hover:bg-gray-800/40"
                  >
                    <td className="whitespace-nowrap px-5 py-4">
                      <p className="text-sm font-medium text-white">
                        {transaction.title}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {transaction.type === "income"
                          ? "Income"
                          : "Expense"}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-400">
                      <span className="rounded-lg bg-gray-800 px-3 py-1.5">
                        {transaction.category?.name ||
                          "Uncategorized"}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-400">
                      {formatDate(transaction.date)}
                    </td>

                    <td
                      className={`whitespace-nowrap px-5 py-4 text-sm font-semibold ${
                        transaction.type === "income"
                          ? "text-green-400"
                          : "text-red-400"
                      }`}
                    >
                      {transaction.type === "income" ? "+" : "-"}
                      {formatCurrency(transaction.amount)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="4"
                    className="px-5 py-10 text-center text-gray-500"
                  >
                    No transactions available yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default Dashboard;
