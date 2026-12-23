
import { Link, Outlet } from "react-router-dom";

const AuthLayout = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-950 px-4 py-10">

      <div className="w-full max-w-md">

        {/* Logo */}
        <Link
          to="/login"
          className="mb-8 flex items-center justify-center gap-2"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-xl font-bold text-white">
            E
          </div>

          <span className="text-2xl font-bold text-white">
            Expense<span className="text-indigo-400">Pro</span>
          </span>
        </Link>

        {/* Authentication Content */}
        <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6 shadow-2xl sm:p-8">
          <Outlet />
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} ExpensePro. All rights reserved.
        </p>

      </div>
    </div>
  );
};

export default AuthLayout;
