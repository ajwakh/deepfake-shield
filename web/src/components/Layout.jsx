
import { Outlet } from "react-router";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import Footer from "./Footer";

function Layout() {
  return (
    <div className="flex min-h-screen bg-[#09090B] text-white">

      {/* Dark Sidebar */}
      <Sidebar />

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col bg-[#09090B]">

        {/* Top Navbar */}
        <Navbar />

        {/* Page Content */}
        <main className="flex-1 bg-[#09090B] p-6 text-white">
          <Outlet />
        </main>

        {/* Footer */}
        <Footer />

      </div>
    </div>
  );
}

export default Layout;
