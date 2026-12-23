
import { useEffect, useState } from "react";
import api from "../../services/api";

const getTodayDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const initialFormData = {
  title: "",
  amount: "",
  type: "expense",
  category: "",
  description: "",
  date: getTodayDate(),
  paymentMethod: "cash",
};

const TransactionForm = ({ onSuccess, onCancel }) => {
  const [formData, setFormData] = useState(initialFormData);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load categories from backend.
  useEffect(() => {
    let isMounted = true;

    const fetchCategories = async () => {
      try {
        const response = await api.get("/categories");

        if (isMounted) {
          setCategories(response.data.categories || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load categories."
          );
        }
      } finally {
        if (isMounted) {
          setCategoriesLoading(false);
        }
      }
    };

    fetchCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  // Only show categories matching the selected type.
  const filteredCategories = categories.filter(
    (category) => category.type === formData.type
  );

  // Handle input changes.
  const handleChange = (e) => {
    const { name, value } = e.target;

    setError("");
    setSuccess("");

    setFormData((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "type" ? { category: "" } : {}),
    }));
  };

  // Submit transaction.
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.title.trim()) {
      setError("Please enter a transaction title.");
      return;
    }

    if (formData.title.trim().length < 2) {
      setError("Title must contain at least 2 characters.");
      return;
    }

    if (!formData.amount || Number(formData.amount) <= 0) {
      setError("Amount must be greater than zero.");
      return;
    }

    if (!formData.category) {
      setError("Please select a category.");
      return;
    }

    if (!formData.date) {
      setError("Please select a transaction date.");
      return;
    }

    try {
      setSubmitting(true);

      const transactionData = {
        ...formData,
        title: formData.title.trim(),
        amount: Number(formData.amount),
        description: formData.description.trim(),
      };

      const response = await api.post(
        "/transactions",
        transactionData
      );

      setSuccess(
        response.data.message || "Transaction created successfully."
      );

      setFormData({
        ...initialFormData,
        date: getTodayDate(),
      });

      if (onSuccess) {
        onSuccess(response.data.transaction);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create transaction. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900 p-5 sm:p-6">
      {/* Form Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">
            Add Transaction
          </h2>
          <p className="mt-1 text-sm text-gray-400">
            Enter your income or expense details.
          </p>
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg px-3 py-2 text-sm text-gray-400 transition hover:bg-gray-800 hover:text-white"
          >
            Cancel
          </button>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-5 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="mb-5 rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-400">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Transaction Type */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-300">
            Transaction Type
          </label>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() =>
                handleChange({
                  target: { name: "type", value: "expense" },
                })
              }
              className={`rounded-lg border px-4 py-3 text-sm font-semibold transition ${
                formData.type === "expense"
                  ? "border-red-500 bg-red-500/10 text-red-400"
                  : "border-gray-700 bg-gray-800 text-gray-400 hover:border-gray-600"
              }`}
            >
              Expense
            </button>

            <button
              type="button"
              onClick={() =>
                handleChange({
                  target: { name: "type", value: "income" },
                })
              }
              className={`rounded-lg border px-4 py-3 text-sm font-semibold transition ${
                formData.type === "income"
                  ? "border-green-500 bg-green-500/10 text-green-400"
                  : "border-gray-700 bg-gray-800 text-gray-400 hover:border-gray-600"
              }`}
            >
              Income
            </button>
          </div>
        </div>

        {/* Title */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-300">
            Transaction Title
          </label>

          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g. Grocery shopping"
            maxLength={100}
            required
            className="w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-blue-500"
          />
        </div>

        {/* Amount and Category */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">
              Amount (PKR)
            </label>

            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              placeholder="e.g. 5000"
              min="0.01"
              step="0.01"
              required
              className="w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">
              Category
            </label>

            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              disabled={categoriesLoading || filteredCategories.length === 0}
              required
              className="w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 text-sm text-white outline-none focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="">
                {categoriesLoading
                  ? "Loading categories..."
                  : filteredCategories.length === 0
                    ? "No categories available"
                    : "Select category"}
              </option>

              {filteredCategories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.icon || "📁"} {category.name}
                </option>
              ))}
            </select>

            {!categoriesLoading &&
              filteredCategories.length === 0 && (
                <p className="mt-2 text-xs text-yellow-400">
                  Create a {formData.type} category first.
                </p>
              )}
          </div>
        </div>

        {/* Date and Payment Method */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">
              Transaction Date
            </label>

            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">
              Payment Method
            </label>

            <select
              name="paymentMethod"
              value={formData.paymentMethod}
              onChange={handleChange}
              className="w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
            >
              <option value="cash">Cash</option>
              <option value="debit_card">Debit Card</option>
              <option value="credit_card">Credit Card</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="mobile_wallet">Mobile Wallet</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-300">
            Description (Optional)
          </label>

          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Add additional details..."
            rows={4}
            maxLength={500}
            className="w-full resize-none rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-blue-500"
          />

          <p className="mt-1 text-right text-xs text-gray-500">
            {formData.description.length}/500
          </p>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={submitting || categoriesLoading || filteredCategories.length === 0}
          className="w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Saving Transaction..." : "Add Transaction"}
        </button>
      </form>
    </div>
  );
};

export default TransactionForm;
