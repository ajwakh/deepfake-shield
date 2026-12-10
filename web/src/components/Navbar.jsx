import { Link, useNavigate } from "react-router";
import { Bell, LogOut, Search, ShieldCheck, UserCircle } from "lucide-react";
import useAuth from "../hooks/useAuth";

function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  function handleSignOut() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <header className="sticky top-0 z-40 flex min-h-20 items-center justify-between border-b border-zinc-800 bg-[#09090B] px-8 py-4">

      {/* Left Section */}
      <div>
        <h2 className="text-xl font-bold text-white">
          AI Security Dashboard
        </h2>
        <p className="mt-1 text-xs text-zinc-400">
          Monitor and protect digital content
        </p>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-5">

        {/* Search */}
        <div className="hidden items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2.5 md:flex">
          <Search size={17} className="text-zinc-400" aria-hidden="true" />
          <label htmlFor="navbar-search" className="sr-only">
            Search
          </label>
          <input
            id="navbar-search"
            type="search"
            placeholder="Search..."
            className="w-36 bg-transparent text-sm text-white outline-none placeholder:text-zinc-500"
          />
        </div>

        {/* Notifications */}
        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-xl p-2.5 text-zinc-400 transition hover:bg-zinc-800 hover:text-blue-400"
        >
          <Bell size={21} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
        </button>

        {/* Profile / account */}
        {isAuthenticated ? (
          <div className="flex items-center gap-3 border-l border-zinc-700 pl-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/20">
              <UserCircle size={23} className="text-blue-400" />
            </div>

            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-white">
                {user?.name}
              </p>
              <p className="text-xs text-zinc-400">
                {user?.role === "admin" ? "Administrator" : "AI Security Member"}
              </p>
            </div>

            <ShieldCheck size={17} className="text-green-400" />

            <button
              type="button"
              onClick={handleSignOut}
              className="flex items-center gap-2 rounded-xl border border-zinc-700 px-3 py-2 text-sm font-medium text-zinc-300 transition hover:bg-zinc-800 hover:text-red-400"
            >
              <LogOut size={16} />
              Sign out
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3 border-l border-zinc-700 pl-5">
            <Link
              to="/login"
              className="rounded-xl border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-300 transition hover:bg-zinc-800"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="rounded-xl bg-green-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-green-700"
            >
              Register
            </Link>
          </div>
        )}

      </div>
    </header>
  );
}

export default Navbar;