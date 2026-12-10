
import { useContext } from "react";
import { NavLink } from "react-router";
import { AuthContext } from "./AuthProvider";
import {
  ShieldCheck,
  LayoutDashboard,
  Image,
  Video,
  AudioLines,
  History,
  Settings,
  UserRound,
  Activity,
  Shield,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Image Detection", path: "/scan", icon: Image },
  { name: "Video Detection", path: "/video-detection", icon: Video },
  { name: "Audio Detection", path: "/audio-detection", icon: AudioLines },
  { name: "Scan History", path: "/history", icon: History },
];

function Sidebar() {
  // Read the context directly (not useAuth) so the sidebar still renders on its own.
  const auth = useContext(AuthContext);
  const items = auth?.isAdmin
    ? [...menuItems, { name: "Admin", path: "/admin", icon: Shield }]
    : menuItems;

  return (
    <aside className="flex min-h-screen w-64 shrink-0 flex-col border-r border-zinc-800 bg-[#18181B] px-4 py-6 text-white">

      {/* Logo */}
      <div className="mb-10 flex items-center gap-3 px-2">
        <div className="rounded-xl bg-blue-600 p-2">
          <ShieldCheck size={25} className="text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold">DeepFake Shield</h1>
          <p className="text-xs text-zinc-400">AI Detection System</p>
        </div>
      </div>

      {/* Navigation */}
      <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
        Main Menu
      </p>

      <nav className="flex flex-col gap-2">
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all ${
                  isActive
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-900/30"
                    : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
                }`
              }
            >
              <Icon size={20} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Section */}
      <div className="mt-auto space-y-3 pt-8">

        <div className="rounded-xl border border-zinc-700 bg-zinc-900 p-3">
          <div className="flex items-center gap-2">
            <Activity size={18} className="text-green-400" />
            <span className="text-sm font-medium">System Status</span>
          </div>
          <p className="mt-2 text-xs text-zinc-400">
            Frontend Demo Mode
          </p>
        </div>

        <NavLink
          to="/login"
          className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
        >
          <UserRound size={20} />
          Account
        </NavLink>

        <div className="flex items-center gap-3 border-t border-zinc-700 px-2 pt-4">
          <Settings size={18} className="text-zinc-500" />
          <span className="text-xs text-zinc-500">
            DeepFake Shield v1.0
          </span>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
