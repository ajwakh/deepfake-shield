import { Link } from "react-router";

function Sidebar() {
  return (
    <aside className="w-64 min-h-screen bg-gray-900 text-white p-5">
      <h2 className="text-xl font-bold mb-8">
        DeepFake Shield
      </h2>

      <nav className="flex flex-col gap-4">
        <Link to="/">Home</Link>
        <Link to="/scan">Scan Image</Link>
        <Link to="/history">Scan History</Link>
        <Link to="/login">Login</Link>
        <Link to="/register">Register</Link>
      </nav>
    </aside>
  );
}

export default Sidebar;