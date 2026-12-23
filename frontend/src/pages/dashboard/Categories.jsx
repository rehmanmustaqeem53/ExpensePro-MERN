
import { useEffect, useState } from "react";
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiRefreshCw,
  FiX,
  FiTag,
  FiCoffee,
  FiShoppingCart,
  FiShoppingBag,
  FiTruck,
  FiHome,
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
  FiTrendingUp,
  FiShield,
  FiSmartphone,
  FiDroplet,
  FiTool,
  FiCamera,
  FiStar,
  FiCircle,
  FiCheck,
} from "react-icons/fi";

import api from "../../services/api";

// Available category icons.
const iconOptions = [
  { name: "coffee", label: "Food", Icon: FiCoffee },
  { name: "shopping-cart", label: "Groceries", Icon: FiShoppingCart },
  { name: "shopping-bag", label: "Shopping", Icon: FiShoppingBag },
  { name: "truck", label: "Transport", Icon: FiTruck },
  { name: "home", label: "Home", Icon: FiHome },
  { name: "heart", label: "Health", Icon: FiHeart },
  { name: "book", label: "Education", Icon: FiBook },
  { name: "gift", label: "Gifts", Icon: FiGift },
  { name: "briefcase", label: "Business", Icon: FiBriefcase },
  { name: "monitor", label: "Freelancing", Icon: FiMonitor },
  { name: "zap", label: "Electricity", Icon: FiZap },
  { name: "wifi", label: "Internet", Icon: FiWifi },
  { name: "film", label: "Entertainment", Icon: FiFilm },
  { name: "music", label: "Music", Icon: FiMusic },
  { name: "dollar-sign", label: "Salary", Icon: FiDollarSign },
  { name: "credit-card", label: "Payment", Icon: FiCreditCard },
  { name: "trending-up", label: "Investment", Icon: FiTrendingUp },
  { name: "shield", label: "Insurance", Icon: FiShield },
  { name: "smartphone", label: "Mobile", Icon: FiSmartphone },
  { name: "droplet", label: "Water", Icon: FiDroplet },
  { name: "tool", label: "Maintenance", Icon: FiTool },
  { name: "camera", label: "Photography", Icon: FiCamera },
  { name: "star", label: "Other", Icon: FiStar },
  { name: "circle", label: "General", Icon: FiCircle },
];

const initialForm = {
  name: "",
  type: "expense",
  icon: "circle",
  color: "#64748b",
};

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch categories.
  const fetchCategories = async () => {
    try {
      setError("");

      const response = await api.get("/categories");

      setCategories(response.data.categories || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load categories."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Initial category loading.
  useEffect(() => {
    let isMounted = true;

    const loadCategories = async () => {
      try {
        const response = await api.get("/categories");

        if (isMounted) {
          setCategories(response.data.categories || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message || "Failed to load categories."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  // Handle form input changes.
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Reset form.
  const resetForm = () => {
    setFormData(initialForm);
    setEditingId(null);
    setShowForm(false);
  };

  // Open create form.
  const openCreateForm = () => {
    setFormData(initialForm);
    setEditingId(null);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  // Edit category.
  const handleEdit = (category) => {
    if (category.isDefault) return;

    setFormData({
      name: category.name,
      type: category.type,
      icon: category.icon || "circle",
      color: category.color || "#64748b",
    });

    setEditingId(category._id);
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  // Create or update category.
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (formData.name.trim().length < 2) {
      setError("Category name must contain at least 2 characters.");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        name: formData.name.trim(),
        type: formData.type,
        icon: formData.icon,
        color: formData.color,
      };

      if (editingId) {
        await api.put(`/categories/${editingId}`, payload);
        setSuccess("Category updated successfully.");
      } else {
        await api.post("/categories", payload);
        setSuccess("Category created successfully.");
      }

      resetForm();
      await fetchCategories();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save category."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Delete category.
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await api.delete(`/categories/${id}`);

      setSuccess("Category deleted successfully.");
      await fetchCategories();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete category."
      );
    }
  };

  // Refresh categories.
  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchCategories();
  };

  // Get selected icon component.
  const getCategoryIcon = (iconName) => {
    return (
      iconOptions.find((item) => item.name === iconName)?.Icon || FiTag
    );
  };

  // Separate income and expense categories.
  const expenseCategories = categories.filter(
    (category) => category.type === "expense"
  );

  const incomeCategories = categories.filter(
    (category) => category.type === "income"
  );

  // Render category cards.
  const renderCategoryList = (items) => {
    if (items.length === 0) {
      return (
        <div className="rounded-xl border border-dashed border-gray-700 p-8 text-center">
          <FiTag className="mx-auto mb-3 text-3xl text-gray-500" />

          <p className="text-sm text-gray-400">
            No categories found.
          </p>
        </div>
      );
    }

    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((category) => {
          const CategoryIcon = getCategoryIcon(category.icon);

          return (
            <div
              key={category._id}
              className="flex items-center justify-between gap-3 rounded-xl border border-gray-800 bg-gray-900 p-4"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor: `${category.color || "#64748b"}20`,
                    color: category.color || "#64748b",
                  }}
                >
                  <CategoryIcon size={20} />
                </div>

                <div className="min-w-0">
                  <h3 className="truncate font-medium text-white">
                    {category.name}
                  </h3>

                  <p className="text-xs capitalize text-gray-400">
                    {category.type}
                    {category.isDefault && " • Default"}
                  </p>
                </div>
              </div>

              {!category.isDefault && (
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(category)}
                    title="Edit category"
                    className="rounded-lg p-2 text-blue-400 transition hover:bg-blue-500/10"
                  >
                    <FiEdit2 size={17} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(category._id)}
                    title="Delete category"
                    className="rounded-lg p-2 text-red-400 transition hover:bg-red-500/10"
                  >
                    <FiTrash2 size={17} />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-7 text-white">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">
            Categories
          </h1>

          <p className="mt-1 text-sm text-gray-400">
            Organize your income and expenses.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleRefresh}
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
            onClick={() => {
              if (showForm) {
                resetForm();
              } else {
                openCreateForm();
              }
            }}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium transition hover:bg-blue-700"
          >
            {showForm ? <FiX /> : <FiPlus />}
            {showForm ? "Close" : "Add Category"}
          </button>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-400">
          {success}
        </div>
      )}

      {/* Category Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-xl border border-gray-800 bg-gray-900 p-5 sm:p-6"
        >
          <h2 className="text-lg font-semibold">
            {editingId ? "Edit Category" : "Create Category"}
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            {/* Category Name */}
            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Category Name
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Groceries"
                maxLength={50}
                required
                className="w-full rounded-lg border border-gray-700 bg-gray-950 px-4 py-3 text-white outline-none focus:border-blue-500"
              />
            </div>

            {/* Category Type */}
            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Category Type
              </label>

              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-700 bg-gray-950 px-4 py-3 text-white outline-none focus:border-blue-500"
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>

            {/* Icon Selection */}
            <div className="sm:col-span-2">
              <label className="mb-3 block text-sm text-gray-300">
                Select Category Icon
              </label>

              <div className="grid grid-cols-4 gap-3 sm:grid-cols-5 md:grid-cols-7">
                {iconOptions.map(({ name, label, Icon }) => {
                  const selected = formData.icon === name;

                  return (
                    <button
                      key={name}
                      type="button"
                      onClick={() =>
                        setFormData((previous) => ({
                          ...previous,
                          icon: name,
                        }))
                      }
                      title={label}
                      aria-label={`Select ${label} icon`}
                      aria-pressed={selected}
                      className={`relative flex flex-col items-center justify-center gap-2 rounded-xl border p-3 transition ${
                        selected
                          ? "border-blue-500 bg-blue-500/10 text-blue-400"
                          : "border-gray-700 bg-gray-950 text-gray-400 hover:border-gray-500 hover:text-white"
                      }`}
                    >
                      <Icon size={22} />

                      <span className="text-xs">{label}</span>

                      {selected && (
                        <span className="absolute right-1 top-1 text-blue-400">
                          <FiCheck size={13} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Category Color */}
            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Category Color
              </label>

              <div className="flex items-center gap-3 rounded-lg border border-gray-700 bg-gray-950 p-2">
                <input
                  type="color"
                  name="color"
                  value={formData.color}
                  onChange={handleChange}
                  className="h-9 w-12 cursor-pointer rounded"
                />

                <span className="text-sm text-gray-300">
                  {formData.color}
                </span>
              </div>
            </div>
          </div>

          {/* Form Buttons */}
          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium transition hover:bg-blue-700 disabled:opacity-50"
            >
              {submitting
                ? "Saving..."
                : editingId
                  ? "Update Category"
                  : "Create Category"}
            </button>

            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-gray-700 px-5 py-2.5 text-sm transition hover:bg-gray-800"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Category Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
          <p className="text-sm text-gray-400">Total Categories</p>

          <h2 className="mt-2 text-3xl font-bold">
            {categories.length}
          </h2>
        </div>

        <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
          <p className="text-sm text-gray-400">Expense Categories</p>

          <h2 className="mt-2 text-3xl font-bold text-red-400">
            {expenseCategories.length}
          </h2>
        </div>

        <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
          <p className="text-sm text-gray-400">Income Categories</p>

          <h2 className="mt-2 text-3xl font-bold text-green-400">
            {incomeCategories.length}
          </h2>
        </div>
      </div>

      {/* Category Lists */}
      {loading ? (
        <div className="py-12 text-center text-gray-400">
          Loading categories...
        </div>
      ) : (
        <>
          <section className="space-y-4">
            <h2 className="text-lg font-semibold">
              Expense Categories
            </h2>

            {renderCategoryList(expenseCategories)}
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-semibold">
              Income Categories
            </h2>

            {renderCategoryList(incomeCategories)}
          </section>
        </>
      )}
    </div>
  );
};

export default Categories;
