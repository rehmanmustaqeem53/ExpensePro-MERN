
import { useEffect, useMemo, useState } from "react";
import {
  FiRefreshCw,
  FiTrendingUp,
  FiTrendingDown,
  FiDollarSign,
  FiActivity,
  FiCalendar,
  FiFilter,
  FiDownload,
  FiInbox,
} from "react-icons/fi";

import api from "../../services/api";

// Get today's date in YYYY-MM-DD format.
const getToday = () => {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
};

// Get the first day of the current month.
const getMonthStart = () => {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    "01",
  ].join("-");
};

// Currency formatter.
const formatCurrency = (amount) => {
  return `Rs. ${Number(amount || 0).toLocaleString("en-PK", {
    maximumFractionDigits: 2,
  })}`;
};

// Date formatter.
const formatDate = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// Short date formatter for charts.
const formatShortDate = (date) => {
  if (!date) return "";

  const [ month, day] = date.split("-");

  return `${day}/${month}`;
};

const Reports = () => {
  const [report, setReport] = useState(null);
  const [categories, setCategories] = useState([]);

  const [filters, setFilters] = useState({
    startDate: getMonthStart(),
    endDate: getToday(),
    type: "",
    category: "",
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");

  // Fetch report data.
  const fetchReport = async (selectedFilters = filters) => {
    try {
      setError("");

      const params = {};

      if (selectedFilters.startDate) {
        params.startDate = selectedFilters.startDate;
      }

      if (selectedFilters.endDate) {
        params.endDate = selectedFilters.endDate;
      }

      if (selectedFilters.type) {
        params.type = selectedFilters.type;
      }

      if (selectedFilters.category) {
        params.category = selectedFilters.category;
      }

      const response = await api.get("/reports", {
        params,
      });

      setReport(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load financial report."
      );
    }
  };

  // Initial loading.
  useEffect(() => {
    let isMounted = true;

    const loadInitialData = async () => {
      try {
        const [reportResponse, categoryResponse] =
          await Promise.all([
            api.get("/reports", {
              params: {
                startDate: getMonthStart(),
                endDate: getToday(),
              },
            }),
            api.get("/categories"),
          ]);

        if (!isMounted) return;

        setReport(reportResponse.data);

        setCategories(
          categoryResponse.data.categories || []
        );
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load report information."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadInitialData();

    return () => {
      isMounted = false;
    };
  }, []);

  // Update filters.
  const handleFilterChange = (e) => {
    const { name, value } = e.target;

    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Apply filters.
  const handleApplyFilters = async (e) => {
    e.preventDefault();

    if (
      filters.startDate &&
      filters.endDate &&
      filters.startDate > filters.endDate
    ) {
      setError("Start date cannot be after end date.");
      return;
    }

    setRefreshing(true);

    await fetchReport(filters);

    setRefreshing(false);
  };

  // Reset filters.
  const handleResetFilters = async () => {
    const defaultFilters = {
      startDate: getMonthStart(),
      endDate: getToday(),
      type: "",
      category: "",
    };

    setFilters(defaultFilters);
    setRefreshing(true);

    await fetchReport(defaultFilters);

    setRefreshing(false);
  };

  // Summary values.
  const summary = report?.summary || {
    totalIncome: 0,
    totalExpenses: 0,
    balance: 0,
    totalTransactions: 0,
    incomeCount: 0,
    expenseCount: 0,
  };

  // Daily chart data.
  const dailyChartData = useMemo(() => {
    const trends = report?.dailyTrend || [];
    const grouped = {};

    trends.forEach((item) => {
      const date = item._id?.date;

      if (!date) return;

      if (!grouped[date]) {
        grouped[date] = {
          date,
          income: 0,
          expense: 0,
        };
      }

      if (item._id.type === "income") {
        grouped[date].income += Number(item.total || 0);
      }

      if (item._id.type === "expense") {
        grouped[date].expense += Number(item.total || 0);
      }
    });

    return Object.values(grouped).sort((a, b) =>
      a.date.localeCompare(b.date)
    );
  }, [report]);

  const maxDailyAmount = Math.max(
    1,
    ...dailyChartData.flatMap((item) => [
      item.income,
      item.expense,
    ])
  );

  // Category breakdown.
  const categoryBreakdown = report?.categoryBreakdown || [];

  const maxCategoryAmount = Math.max(
    1,
    ...categoryBreakdown.map((item) =>
      Number(item.total || 0)
    )
  );

  // Export visible transactions as CSV.
  const handleExportCSV = () => {
    const transactions = report?.transactions || [];

    if (transactions.length === 0) {
      setError("There are no transactions to export.");
      return;
    }

    const headers = [
      "Title",
      "Type",
      "Category",
      "Amount",
      "Date",
      "Payment Method",
      "Description",
    ];

    const rows = transactions.map((transaction) => [
      transaction.title || "",
      transaction.type || "",
      transaction.category?.name || "Uncategorized",
      transaction.amount || 0,
      transaction.date
        ? new Date(transaction.date).toISOString().split("T")[0]
        : "",
      transaction.paymentMethod || "",
      transaction.description || "",
    ]);

    const escapeCSV = (value) => {
      const text = String(value).replace(/"/g, '""');
      return `"${text}"`;
    };

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "expensepro-report.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center text-gray-400">
        Loading financial reports...
      </div>
    );
  }

  return (
    <div className="space-y-7 text-white">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">
            Financial Reports
          </h1>

          <p className="mt-1 text-sm text-gray-400">
            Understand your income, expenses and spending habits.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={async () => {
              setRefreshing(true);
              await fetchReport(filters);
              setRefreshing(false);
            }}
            disabled={refreshing}
            className="flex items-center gap-2 rounded-lg border border-gray-700 px-4 py-2.5 text-sm transition hover:bg-gray-800 disabled:opacity-50"
          >
            <FiRefreshCw
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium transition hover:bg-blue-700"
          >
            <FiDownload />
            Export CSV
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Filters */}
      <form
        onSubmit={handleApplyFilters}
        className="rounded-xl border border-gray-800 bg-gray-900 p-5"
      >
        <div className="mb-5 flex items-center gap-2">
          <FiFilter className="text-blue-400" />

          <h2 className="font-semibold">Report Filters</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div>
            <label className="mb-2 block text-sm text-gray-400">
              Start Date
            </label>

            <input
              type="date"
              name="startDate"
              value={filters.startDate}
              onChange={handleFilterChange}
              className="w-full rounded-lg border border-gray-700 bg-gray-950 px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-400">
              End Date
            </label>

            <input
              type="date"
              name="endDate"
              value={filters.endDate}
              min={filters.startDate || undefined}
              onChange={handleFilterChange}
              className="w-full rounded-lg border border-gray-700 bg-gray-950 px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-400">
              Transaction Type
            </label>

            <select
              name="type"
              value={filters.type}
              onChange={handleFilterChange}
              className="w-full rounded-lg border border-gray-700 bg-gray-950 px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
            >
              <option value="">All Transactions</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-400">
              Category
            </label>

            <select
              name="category"
              value={filters.category}
              onChange={handleFilterChange}
              className="w-full rounded-lg border border-gray-700 bg-gray-950 px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
            >
              <option value="">All Categories</option>

              {categories.map((category) => (
                <option
                  key={category._id}
                  value={category._id}
                >
                  {category.name} ({category.type})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={refreshing}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium transition hover:bg-blue-700 disabled:opacity-50"
          >
            {refreshing ? "Applying..." : "Apply Filters"}
          </button>

          <button
            type="button"
            onClick={handleResetFilters}
            disabled={refreshing}
            className="rounded-lg border border-gray-700 px-5 py-2.5 text-sm transition hover:bg-gray-800"
          >
            Reset Filters
          </button>
        </div>
      </form>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-400">Total Income</p>

            <div className="rounded-lg bg-green-500/10 p-2 text-green-400">
              <FiTrendingUp size={20} />
            </div>
          </div>

          <h2 className="mt-4 text-2xl font-bold text-green-400">
            {formatCurrency(summary.totalIncome)}
          </h2>

          <p className="mt-2 text-xs text-gray-500">
            {summary.incomeCount || 0} income transactions
          </p>
        </div>

        <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-400">Total Expenses</p>

            <div className="rounded-lg bg-red-500/10 p-2 text-red-400">
              <FiTrendingDown size={20} />
            </div>
          </div>

          <h2 className="mt-4 text-2xl font-bold text-red-400">
            {formatCurrency(summary.totalExpenses)}
          </h2>

          <p className="mt-2 text-xs text-gray-500">
            {summary.expenseCount || 0} expense transactions
          </p>
        </div>

        <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-400">Net Balance</p>

            <div className="rounded-lg bg-blue-500/10 p-2 text-blue-400">
              <FiDollarSign size={20} />
            </div>
          </div>

          <h2
            className={`mt-4 text-2xl font-bold ${
              Number(summary.balance) >= 0
                ? "text-blue-400"
                : "text-red-400"
            }`}
          >
            {formatCurrency(summary.balance)}
          </h2>

          <p className="mt-2 text-xs text-gray-500">
            Income minus expenses
          </p>
        </div>

        <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-400">
              Total Transactions
            </p>

            <div className="rounded-lg bg-purple-500/10 p-2 text-purple-400">
              <FiActivity size={20} />
            </div>
          </div>

          <h2 className="mt-4 text-2xl font-bold text-white">
            {summary.totalTransactions || 0}
          </h2>

          <p className="mt-2 text-xs text-gray-500">
            All matching transactions
          </p>
        </div>
      </div>

      {/* Income vs Expense */}
      <div className="rounded-xl border border-gray-800 bg-gray-900 p-5 sm:p-6">
        <h2 className="text-lg font-semibold">
          Income vs. Expenses
        </h2>

        <p className="mt-1 text-sm text-gray-400">
          Comparison for the selected date range.
        </p>

        <div className="mt-7 space-y-6">
          <div>
            <div className="mb-2 flex justify-between text-sm">
              <span className="text-gray-300">Income</span>

              <span className="font-semibold text-green-400">
                {formatCurrency(summary.totalIncome)}
              </span>
            </div>

            <div className="h-4 overflow-hidden rounded-full bg-gray-800">
              <div
                className="h-full rounded-full bg-green-500 transition-all duration-500"
                style={{
                  width: `${
                    summary.totalIncome + summary.totalExpenses > 0
                      ? (summary.totalIncome /
                          (summary.totalIncome +
                            summary.totalExpenses)) *
                        100
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>

          <div>
            <div className="mb-2 flex justify-between text-sm">
              <span className="text-gray-300">Expenses</span>

              <span className="font-semibold text-red-400">
                {formatCurrency(summary.totalExpenses)}
              </span>
            </div>

            <div className="h-4 overflow-hidden rounded-full bg-gray-800">
              <div
                className="h-full rounded-full bg-red-500 transition-all duration-500"
                style={{
                  width: `${
                    summary.totalIncome + summary.totalExpenses > 0
                      ? (summary.totalExpenses /
                          (summary.totalIncome +
                            summary.totalExpenses)) *
                        100
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Daily Trend */}
      <div className="rounded-xl border border-gray-800 bg-gray-900 p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold">
              Daily Financial Trend
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              Daily income and expense activity.
            </p>
          </div>

          <div className="flex gap-4 text-xs">
            <span className="flex items-center gap-2 text-gray-400">
              <span className="h-2.5 w-2.5 rounded-full bg-green-500" />
              Income
            </span>

            <span className="flex items-center gap-2 text-gray-400">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
              Expense
            </span>
          </div>
        </div>

        {dailyChartData.length === 0 ? (
          <div className="py-12 text-center text-sm text-gray-500">
            No daily transaction data available for this period.
          </div>
        ) : (
          <div className="mt-8 overflow-x-auto">
            <div
              className="flex min-w-full items-end gap-4"
              style={{
                minWidth: `${Math.max(
                  dailyChartData.length * 65,
                  300
                )}px`,
                height: "230px",
              }}
            >
              {dailyChartData.map((item) => {
                const incomeHeight =
                  (item.income / maxDailyAmount) * 160;

                const expenseHeight =
                  (item.expense / maxDailyAmount) * 160;

                return (
                  <div
                    key={item.date}
                    className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                  >
                    <div className="flex h-[175px] w-full items-end justify-center gap-1">
                      <div
                        title={`Income: ${formatCurrency(item.income)}`}
                        className="w-4 max-w-[40%] rounded-t bg-green-500 transition-all hover:bg-green-400"
                        style={{
                          height: `${Math.max(
                            incomeHeight,
                            item.income > 0 ? 3 : 0
                          )}px`,
                        }}
                      />

                      <div
                        title={`Expense: ${formatCurrency(item.expense)}`}
                        className="w-4 max-w-[40%] rounded-t bg-red-500 transition-all hover:bg-red-400"
                        style={{
                          height: `${Math.max(
                            expenseHeight,
                            item.expense > 0 ? 3 : 0
                          )}px`,
                        }}
                      />
                    </div>

                    <span className="mt-3 whitespace-nowrap text-[10px] text-gray-500">
                      {formatShortDate(item.date)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Category Breakdown */}
      <div className="rounded-xl border border-gray-800 bg-gray-900 p-5 sm:p-6">
        <div>
          <h2 className="text-lg font-semibold">
            Category Breakdown
          </h2>

          <p className="mt-1 text-sm text-gray-400">
            Spending distribution by category.
          </p>
        </div>

        {categoryBreakdown.length === 0 ? (
          <div className="py-12 text-center text-sm text-gray-500">
            No category breakdown available.
          </div>
        ) : (
          <div className="mt-6 space-y-5">
            {categoryBreakdown
              .slice()
              .sort(
                (a, b) =>
                  Number(b.total || 0) -
                  Number(a.total || 0)
              )
              .map((category) => (
                <div key={category.categoryId || category.name}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{
                          backgroundColor:
                            category.color || "#64748b",
                        }}
                      />

                      <span className="truncate text-sm text-gray-300">
                        {category.name}
                      </span>
                    </div>

                    <div className="shrink-0 text-right">
                      <span className="text-sm font-semibold text-white">
                        {formatCurrency(category.total)}
                      </span>

                      <span className="ml-2 text-xs text-gray-500">
                        ({category.count})
                      </span>
                    </div>
                  </div>

                  <div className="h-2.5 overflow-hidden rounded-full bg-gray-800">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${
                          (Number(category.total || 0) /
                            maxCategoryAmount) *
                          100
                        }%`,
                        backgroundColor:
                          category.color || "#64748b",
                      }}
                    />
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Transactions Table */}
      <div className="overflow-hidden rounded-xl border border-gray-800 bg-gray-900">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-800 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold">
              Transaction History
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              Transactions matching your selected filters.
            </p>
          </div>

          <span className="text-xs text-gray-400">
            {report?.transactionCount || 0} records
          </span>
        </div>

        {report?.transactionsLimited && (
          <div className="border-b border-yellow-500/20 bg-yellow-500/10 p-3 text-xs text-yellow-400">
            Only the latest 500 matching transactions are included
            in this report.
          </div>
        )}

        {!report?.transactions?.length ? (
          <div className="p-10 text-center">
            <FiInbox className="mx-auto mb-3 text-3xl text-gray-500" />

            <p className="text-sm text-gray-400">
              No transactions found for the selected filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="bg-gray-950 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Transaction</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Type</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4 text-right">
                    Amount
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-800">
                {report.transactions.map((transaction) => (
                  <tr
                    key={transaction._id}
                    className="transition hover:bg-gray-800/50"
                  >
                    <td className="px-5 py-4">
                      <p className="font-medium text-white">
                        {transaction.title}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {transaction.paymentMethod || ""}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-gray-300">
                      {transaction.category?.name ||
                        "Uncategorized"}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs capitalize ${
                          transaction.type === "income"
                            ? "bg-green-500/10 text-green-400"
                            : "bg-red-500/10 text-red-400"
                        }`}
                      >
                        {transaction.type}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-gray-400">
                      {formatDate(transaction.date)}
                    </td>

                    <td
                      className={`px-5 py-4 text-right font-semibold ${
                        transaction.type === "income"
                          ? "text-green-400"
                          : "text-red-400"
                      }`}
                    >
                      {transaction.type === "income" ? "+" : "-"}
                      {formatCurrency(transaction.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Footer note */}
      <div className="flex items-start gap-2 text-xs text-gray-500">
        <FiCalendar className="mt-0.5 shrink-0" />

        <p>
          Reports are calculated using the selected date range and
          filters. CSV export includes the transactions currently
          returned by the report API.
        </p>
      </div>
    </div>
  );
};

export default Reports;
