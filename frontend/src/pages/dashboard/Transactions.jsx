
import { useEffect, useMemo, useState } from "react";

import {
  FiSearch,
  FiRefreshCw,
  FiTrendingUp,
  FiTrendingDown,
  FiInbox,
  FiCalendar,
  FiPlus,
  FiCircle,
  FiSquare,
  FiTag,
  FiCoffee,
  FiTruck,
  FiHome,
  FiShoppingBag,
  FiHeart,
  FiBook,
  FiGift,
  FiBriefcase,
  FiMonitor,
  FiZap,
  FiWifi,
  FiFilm,
  FiMusic,
  FiDollarSign,
  FiCreditCard,
  FiTrash2,
} from "react-icons/fi";

import api from "../../services/api";
import TransactionForm from "../../components/transactions/TransactionForm";

// Convert category icon names into React icons.
const categoryIcons = {
  circle: FiCircle,
  rectangle: FiSquare,
  food: FiCoffee,
  groceries: FiShoppingBag,
  shopping: FiShoppingBag,
  transport: FiTruck,
  fuel: FiTruck,
  home: FiHome,
  healthcare: FiHeart,
  education: FiBook,
  gifts: FiGift,
  business: FiBriefcase,
  salary: FiDollarSign,
  investment: FiTrendingUp,
  entertainment: FiFilm,
  music: FiMusic,
  internet: FiWifi,
  electricity: FiZap,
  subscription: FiMonitor,
  payment: FiCreditCard,
};

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Fetch transactions.
  useEffect(() => {
    let isMounted = true;

    const loadTransactions = async () => {
      try {
        const response = await api.get("/transactions");

        if (isMounted) {
          setTransactions(response.data.transactions || []);
          setError("");
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load transactions. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadTransactions();

    return () => {
      isMounted = false;
    };
  }, []);

  // Refresh transactions.
  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      setError("");

      const response = await api.get("/transactions");
      setTransactions(response.data.transactions || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to refresh transactions. Please try again."
      );
    } finally {
      setRefreshing(false);
    }
  };

  // Handle successful transaction creation.
  const handleTransactionSuccess = async () => {
    setShowForm(false);
    setError("");
    await handleRefresh();
  };

  // Delete transaction.
  const handleDelete = async (transaction) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${transaction.title}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(transaction._id);
      setError("");

      await api.delete(`/transactions/${transaction._id}`);

      // Remove deleted transaction immediately from UI.
      setTransactions((current) =>
        current.filter((item) => item._id !== transaction._id)
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete transaction. Please try again."
      );
    } finally {
      setDeletingId("");
    }
  };

  // Filter transactions.
  const filteredTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      const title = transaction.title?.toLowerCase() || "";
      const category =
        transaction.category?.name?.toLowerCase() || "";
      const description =
        transaction.description?.toLowerCase() || "";

      const searchValue = search.toLowerCase();

      const matchesSearch =
        title.includes(searchValue) ||
        category.includes(searchValue) ||
        description.includes(searchValue);

      const matchesType =
        typeFilter === "all" || transaction.type === typeFilter;

      const transactionDate = transaction.date
        ? new Date(transaction.date)
        : null;

      const matchesStartDate =
        !startDate ||
        (transactionDate &&
          transactionDate >= new Date(`${startDate}T00:00:00`));

      const matchesEndDate =
        !endDate ||
        (transactionDate &&
          transactionDate <= new Date(`${endDate}T23:59:59.999`));

      return (
        matchesSearch &&
        matchesType &&
        matchesStartDate &&
        matchesEndDate
      );
    });
  }, [transactions, search, typeFilter, startDate, endDate]);

  // Calculate income.
  const totalIncome = filteredTransactions
    .filter((transaction) => transaction.type === "income")
    .reduce(
      (total, transaction) => total + Number(transaction.amount || 0),
      0
    );

  // Calculate expenses.
  const totalExpense = filteredTransactions
    .filter((transaction) => transaction.type === "expense")
    .reduce(
      (total, transaction) => total + Number(transaction.amount || 0),
      0
    );

  // Format currency.
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-PK", {
      style: "currency",
      currency: "PKR",
      maximumFractionDigits: 2,
    }).format(amount);
  };

  // Format date.
  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-PK", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-gray-400">
        Loading transactions...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Transactions
          </h1>

          <p className="mt-1 text-sm text-gray-400">
            View and manage all your income and expenses.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center justify-center gap-2 rounded-lg border border-gray-700 bg-gray-800 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FiRefreshCw
              className={refreshing ? "animate-spin" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>

          <button
            type="button"
            onClick={() => setShowForm((previous) => !previous)}
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <FiPlus />
            Add Transaction
          </button>
        </div>
      </div>

      {/* Add Transaction Form */}
      {showForm && (
        <TransactionForm
          onSuccess={handleTransactionSuccess}
          onCancel={() => setShowForm(false)}
        />
      )}

      {/* Error Message */}
      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-400">Total Income</p>
            <FiTrendingUp className="text-xl text-green-400" />
          </div>

          <h2 className="mt-3 text-2xl font-bold text-green-400">
            {formatCurrency(totalIncome)}
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Based on filtered transactions
          </p>
        </div>

        <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-400">Total Expenses</p>
            <FiTrendingDown className="text-xl text-red-400" />
          </div>

          <h2 className="mt-3 text-2xl font-bold text-red-400">
            {formatCurrency(totalExpense)}
          </h2>

          <p className="mt-1 text-xs text-gray-500">
            Based on filtered transactions
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
        <h2 className="mb-4 text-lg font-semibold text-white">
          Filter Transactions
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {/* Search */}
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />

            <input
              type="text"
              placeholder="Search transactions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-gray-700 bg-gray-800 py-2.5 pl-10 pr-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-blue-500"
            />
          </div>

          {/* Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-lg border border-gray-700 bg-gray-800 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
          >
            <option value="all">All Transactions</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          {/* Start Date */}
          <div className="relative">
            <FiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />

            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-lg border border-gray-700 bg-gray-800 py-2.5 pl-10 pr-3 text-sm text-white outline-none focus:border-blue-500"
            />
          </div>

          {/* End Date */}
          <div className="relative">
            <FiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />

            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-lg border border-gray-700 bg-gray-800 py-2.5 pl-10 pr-3 text-sm text-white outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setSearch("");
            setTypeFilter("all");
            setStartDate("");
            setEndDate("");
          }}
          className="mt-4 text-sm text-blue-400 transition hover:text-blue-300"
        >
          Clear Filters
        </button>
      </div>

      {/* Transactions Table */}
      <div className="overflow-hidden rounded-xl border border-gray-800 bg-gray-900">
        <div className="flex flex-col justify-between gap-2 border-b border-gray-800 p-5 sm:flex-row sm:items-center">
          <h2 className="text-lg font-semibold text-white">
            All Transactions
          </h2>

          <p className="text-sm text-gray-400">
            {filteredTransactions.length} transaction(s)
          </p>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <FiInbox className="mb-3 text-4xl text-gray-600" />

            <h3 className="text-lg font-semibold text-white">
              No transactions found
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Try changing your filters or add a new transaction.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="border-b border-gray-800 bg-gray-800/50">
                <tr className="text-xs uppercase tracking-wider text-gray-400">
                  <th className="px-5 py-4 font-medium">Transaction</th>
                  <th className="px-5 py-4 font-medium">Category</th>
                  <th className="px-5 py-4 font-medium">Type</th>
                  <th className="px-5 py-4 font-medium">Date</th>
                  <th className="px-5 py-4 font-medium">Payment</th>
                  <th className="px-5 py-4 text-right font-medium">
                    Amount
                  </th>
                  <th className="px-5 py-4 text-right font-medium">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-800">
                {filteredTransactions.map((transaction) => {
                  const iconName =
                    transaction.category?.icon?.toLowerCase();

                  const CategoryIcon =
                    categoryIcons[iconName] || FiTag;

                  return (
                    <tr
                      key={transaction._id}
                      className="transition hover:bg-gray-800/40"
                    >
                      <td className="px-5 py-4">
                        <div>
                          <p className="font-medium text-white">
                            {transaction.title}
                          </p>

                          {transaction.description && (
                            <p className="mt-1 max-w-[200px] truncate text-xs text-gray-500">
                              {transaction.description}
                            </p>
                          )}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-sm text-gray-300">
                          <CategoryIcon
                            className="shrink-0"
                            style={{
                              color:
                                transaction.category?.color || "#94a3b8",
                            }}
                          />

                          {transaction.category?.name || "Uncategorized"}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            transaction.type === "income"
                              ? "bg-green-500/10 text-green-400"
                              : "bg-red-500/10 text-red-400"
                          }`}
                        >
                          {transaction.type}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-400">
                        {formatDate(transaction.date)}
                      </td>

                      <td className="px-5 py-4 text-sm capitalize text-gray-400">
                        {transaction.paymentMethod?.replaceAll("_", " ") || "—"}
                      </td>

                      <td
                        className={`px-5 py-4 text-right text-sm font-semibold ${
                          transaction.type === "income"
                            ? "text-green-400"
                            : "text-red-400"
                        }`}
                      >
                        {transaction.type === "income" ? "+" : "-"}
                        {formatCurrency(Number(transaction.amount || 0))}
                      </td>

                      {/* Delete Action */}
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(transaction)}
                          disabled={deletingId === transaction._id}
                          title="Delete transaction"
                          aria-label={`Delete ${transaction.title}`}
                          className="rounded-lg p-2 text-red-400 transition hover:bg-red-500/10 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {deletingId === transaction._id ? (
                            <FiRefreshCw className="animate-spin" />
                          ) : (
                            <FiTrash2 />
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Transactions;
