// web/src/pages/Admin.jsx
// The admin dashboard shell: tabs for the four admin pages (in pages/admin/).
import { Suspense } from "react";
import { NavLink, Outlet } from "react-router";
import { ShieldCheck } from "lucide-react";
import PageLoading from "../components/PageLoading";

const TABS = [
  { to: "/admin", text: "Statistics", end: true },
  { to: "/admin/users", text: "Users" },
  { to: "/admin/logs", text: "Logs" },
  { to: "/admin/models", text: "Models" },
];

export default function Admin() {
  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6">
        <div className="mb-3 flex items-center gap-2 text-orange-400">
          <ShieldCheck size={22} />
          <span className="text-sm font-semibold tracking-wider">ADMINISTRATION</span>
        </div>
        <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Users, scan statistics, logs and model versions. Admins never see other people&rsquo;s files.
        </p>
      </div>

      <nav aria-label="Admin sections" className="mb-6 flex flex-wrap gap-2 border-b border-zinc-800 pb-3">
        {TABS.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) =>
              `rounded-lg px-4 py-2 text-sm font-medium transition ${
                isActive ? "bg-zinc-800 text-white" : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
              }`
            }
          >
            {tab.text}
          </NavLink>
        ))}
      </nav>

      {/* Each tab is a lazily loaded page, so switching tabs keeps the shell on screen. */}
      <Suspense fallback={<PageLoading />}>
        <Outlet />
      </Suspense>
    </div>
  );
}
