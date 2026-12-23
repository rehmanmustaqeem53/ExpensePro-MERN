
import { useCallback, useEffect, useState } from "react";

import {
  NavLink,
  Outlet,
  useNavigate,
} from "react-router-dom";

import {
  FiGrid,
  FiCreditCard,
  FiLayers,
  FiTarget,
  FiBarChart2,
  FiSettings,
  FiLogOut,
  FiMenu,
  FiX,
  FiDollarSign,
  FiBell,
} from "react-icons/fi";

import useAuth from "../context/useAuth";
import api from "../services/api";
import { getSocket } from "../services/socket";

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navigation = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: FiGrid,
    },
    {
      name: "Transactions",
      path: "/transactions",
      icon: FiCreditCard,
    },
    {
      name: "Categories",
      path: "/categories",
      icon: FiLayers,
    },
    {
      name: "Budgets",
      path: "/budgets",
      icon: FiTarget,
    },
    {
      name: "Reports",
      path: "/reports",
      icon: FiBarChart2,
    },
    {
      name: "Notifications",
      path: "/notifications",
      icon: FiBell,
    },
    {
      name: "Settings",
      path: "/settings",
      icon: FiSettings,
    },
  ];

  // Fetch unread notification count
  const fetchUnreadCount = useCallback(async () => {
    try {
      const response = await api.get(
        "/notifications/unread-count"
      );

      setUnreadCount(response.data.unreadCount || 0);
    } catch (error) {
      console.error(
        "Unable to fetch unread notifications:",
        error
      );
    }
  }, []);

  // Initial fetch and real-time Socket.IO updates
  useEffect(() => {
    let isMounted = true;

    const loadUnreadCount = async () => {
      try {
        const response = await api.get(
          "/notifications/unread-count"
        );

        if (isMounted) {
          setUnreadCount(response.data.unreadCount || 0);
        }
      } catch (error) {
        console.error(
          "Unable to fetch unread notifications:",
          error
        );
      }
    };

    loadUnreadCount();

    const socket = getSocket();

    if (!socket) {
      return () => {
        isMounted = false;
      };
    }

    // Listen for new notification updates
    const handleNotificationRefresh = () => {
      if (!isMounted) return;

      console.log("Navbar notification count updated");

      fetchUnreadCount();
    };

    socket.on(
      "notifications:refresh",
      handleNotificationRefresh
    );

    return () => {
      isMounted = false;

      socket.off(
        "notifications:refresh",
        handleNotificationRefresh
      );
    };
  }, [fetchUnreadCount]);

  // Logout
  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch {
      navigate("/login", { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white">

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-gray-800 bg-gray-900 transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >

        {/* Logo */}
        <div className="flex h-20 items-center justify-between border-b border-gray-800 px-6">

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600">
              <FiDollarSign size={23} />
            </div>

            <h1 className="text-xl font-bold">
              Expense<span className="text-indigo-400">Pro</span>
            </h1>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="text-gray-400 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <FiX size={22} />
          </button>

        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-6">

          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
            Main Menu
          </p>

          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                    isActive
                      ? "bg-indigo-600 text-white"
                      : "text-gray-400 hover:bg-gray-800 hover:text-white"
                  }`
                }
              >
                <Icon size={19} />

                {item.name}

                {item.name === "Notifications" &&
                  unreadCount > 0 && (
                    <span className="ml-auto rounded-full bg-red-500 px-2 py-0.5 text-xs font-semibold text-white">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
              </NavLink>
            );
          })}

        </nav>

        {/* User and Logout */}
        <div className="border-t border-gray-800 p-4">

          <div className="mb-4 flex items-center gap-3 rounded-lg bg-gray-800 p-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 font-semibold">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {user?.name || "User"}
              </p>

              <p className="truncate text-xs text-gray-400">
                {user?.email || ""}
              </p>
            </div>

          </div>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-red-400 transition hover:bg-red-500/10"
          >
            <FiLogOut size={19} />
            Logout
          </button>

        </div>

      </aside>

      {/* Main Content */}
      <div className="min-h-screen lg:pl-64">

        {/* Top Navbar */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-gray-800 bg-gray-900/95 px-4 backdrop-blur sm:px-6 lg:px-8">

          <div className="flex items-center gap-4">

            <button
              onClick={() => setSidebarOpen(true)}
              className="text-gray-300 hover:text-white lg:hidden"
              aria-label="Open sidebar"
            >
              <FiMenu size={24} />
            </button>

            <div>
              <h2 className="text-lg font-semibold">
                ExpensePro
              </h2>

              <p className="hidden text-xs text-gray-400 sm:block">
                Manage your finances smarter
              </p>
            </div>

          </div>

          <div className="flex items-center gap-4">

            {/* Notification Bell */}
            <button
              onClick={() => navigate("/notifications")}
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-gray-300 transition hover:bg-gray-800 hover:text-white"
              aria-label={`Notifications, ${unreadCount} unread`}
              title="Notifications"
            >
              <FiBell size={22} />

              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-gray-900">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            {/* User Avatar */}
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 font-semibold">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <span className="hidden text-sm font-medium text-gray-300 sm:block">
              {user?.name || "User"}
            </span>

          </div>

        </header>

        {/* Page Content */}
        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>

      </div>

    </div>
  );
};

export default DashboardLayout;
