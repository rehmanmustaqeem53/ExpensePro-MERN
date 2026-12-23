
import { useContext, useState } from "react";
import {
  FiUser,
  FiMail,
  FiLock,
  FiShield,
  FiCalendar,
  FiSave,
  FiKey,
  FiCheckCircle,
  FiAlertCircle,
} from "react-icons/fi";

import AuthContext from "../../context/authContext";
import api from "../../services/api";

// Reusable message component (outside Settings)
const Message = ({ message }) => {
  if (!message.text) return null;

  const isSuccess = message.type === "success";

  return (
    <div
      className={`mb-5 flex items-center gap-3 rounded-xl border p-3 text-sm ${
        isSuccess
          ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
          : "border-red-500/20 bg-red-500/10 text-red-400"
      }`}
    >
      {isSuccess ? (
        <FiCheckCircle className="shrink-0" />
      ) : (
        <FiAlertCircle className="shrink-0" />
      )}

      <span>{message.text}</span>
    </div>
  );
};

const Settings = () => {
  const { user, updateUser } = useContext(AuthContext);

  // Profile form state
  const [profileData, setProfileData] = useState({
    name: user?.name || "",
    email: user?.email || "",
  });

  // Password form state
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [profileMessage, setProfileMessage] = useState({
    type: "",
    text: "",
  });

  const [passwordMessage, setPasswordMessage] = useState({
    type: "",
    text: "",
  });

  // Handle profile inputs
  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfileData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle password inputs
  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswordData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Update profile
  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    setProfileMessage({ type: "", text: "" });

    try {
      setProfileLoading(true);

      const response = await api.put(
        "/auth/profile",
        profileData
      );

      updateUser(response.data.user);

      setProfileMessage({
        type: "success",
        text: response.data.message,
      });
    } catch (error) {
      setProfileMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Unable to update profile. Please try again.",
      });
    } finally {
      setProfileLoading(false);
    }
  };

  // Change password
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    setPasswordMessage({ type: "", text: "" });

    if (
      passwordData.newPassword !==
      passwordData.confirmPassword
    ) {
      setPasswordMessage({
        type: "error",
        text: "New password and confirmation do not match.",
      });
      return;
    }

    try {
      setPasswordLoading(true);

      const response = await api.put(
        "/auth/change-password",
        {
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        }
      );

      setPasswordMessage({
        type: "success",
        text: response.data.message,
      });

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      setPasswordMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Unable to change password. Please try again.",
      });
    } finally {
      setPasswordLoading(false);
    }
  };

  // Format registration date
  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-PK", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const inputClass =
    "w-full rounded-xl border border-gray-700 bg-gray-900 px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

  const labelClass =
    "mb-2 block text-sm font-medium text-gray-300";

  const buttonClass =
    "flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-10">

      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-bold text-white sm:text-3xl">
          Settings
        </h1>

        <p className="mt-2 text-sm text-gray-400">
          Manage your profile, security, and account information.
        </p>
      </div>

      {/* Profile Section */}
      <section className="overflow-hidden rounded-2xl border border-gray-800 bg-gray-900">
        <div className="flex items-center gap-3 border-b border-gray-800 p-5 sm:p-6">
          <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
            <FiUser size={22} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white">
              Profile Information
            </h2>

            <p className="text-sm text-gray-400">
              Update your personal information.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleProfileSubmit}
          className="p-5 sm:p-6"
        >
          <Message message={profileMessage} />

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className={labelClass}>
                Full Name
              </label>

              <div className="relative">
                <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />

                <input
                  id="name"
                  type="text"
                  name="name"
                  value={profileData.name}
                  onChange={handleProfileChange}
                  minLength={2}
                  maxLength={50}
                  required
                  className={`${inputClass} pl-11`}
                  placeholder="Enter your name"
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className={labelClass}>
                Email Address
              </label>

              <div className="relative">
                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />

                <input
                  id="email"
                  type="email"
                  name="email"
                  value={profileData.email}
                  onChange={handleProfileChange}
                  maxLength={254}
                  required
                  className={`${inputClass} pl-11`}
                  placeholder="Enter your email"
                />
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              disabled={profileLoading}
              className={buttonClass}
            >
              <FiSave />

              {profileLoading ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </form>
      </section>

      {/* Password Section */}
      <section className="overflow-hidden rounded-2xl border border-gray-800 bg-gray-900">
        <div className="flex items-center gap-3 border-b border-gray-800 p-5 sm:p-6">
          <div className="rounded-xl bg-purple-500/10 p-3 text-purple-400">
            <FiLock size={22} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white">
              Change Password
            </h2>

            <p className="text-sm text-gray-400">
              Keep your account secure with a strong password.
            </p>
          </div>
        </div>

        <form
          onSubmit={handlePasswordSubmit}
          className="p-5 sm:p-6"
        >
          <Message message={passwordMessage} />

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="currentPassword"
                className={labelClass}
              >
                Current Password
              </label>

              <input
                id="currentPassword"
                type="password"
                name="currentPassword"
                value={passwordData.currentPassword}
                onChange={handlePasswordChange}
                required
                autoComplete="current-password"
                className={inputClass}
                placeholder="Enter current password"
              />
            </div>

            <div>
              <label
                htmlFor="newPassword"
                className={labelClass}
              >
                New Password
              </label>

              <input
                id="newPassword"
                type="password"
                name="newPassword"
                value={passwordData.newPassword}
                onChange={handlePasswordChange}
                minLength={8}
                maxLength={128}
                required
                autoComplete="new-password"
                className={inputClass}
                placeholder="Enter new password"
              />

              <p className="mt-2 text-xs text-gray-500">
                Must contain uppercase, lowercase, and a number.
              </p>
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className={labelClass}
              >
                Confirm New Password
              </label>

              <input
                id="confirmPassword"
                type="password"
                name="confirmPassword"
                value={passwordData.confirmPassword}
                onChange={handlePasswordChange}
                minLength={8}
                maxLength={128}
                required
                autoComplete="new-password"
                className={inputClass}
                placeholder="Confirm new password"
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              disabled={passwordLoading}
              className={buttonClass}
            >
              <FiKey />

              {passwordLoading
                ? "Updating..."
                : "Change Password"}
            </button>
          </div>
        </form>
      </section>

      {/* Account Information */}
      <section className="overflow-hidden rounded-2xl border border-gray-800 bg-gray-900">
        <div className="flex items-center gap-3 border-b border-gray-800 p-5 sm:p-6">
          <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-400">
            <FiShield size={22} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white">
              Account Information
            </h2>

            <p className="text-sm text-gray-400">
              Your account details and status.
            </p>
          </div>
        </div>

        <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6">
          <div className="rounded-xl border border-gray-800 bg-gray-950/50 p-4">
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <FiShield />
              Account Role
            </div>

            <p className="mt-3 font-semibold capitalize text-white">
              {user?.role || "User"}
            </p>
          </div>

          <div className="rounded-xl border border-gray-800 bg-gray-950/50 p-4">
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <FiCalendar />
              Member Since
            </div>

            <p className="mt-3 font-semibold text-white">
              {formatDate(user?.createdAt)}
            </p>
          </div>
        </div>
      </section>

    </div>
  );
};

export default Settings;
