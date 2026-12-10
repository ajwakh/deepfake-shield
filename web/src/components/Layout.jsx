import { Suspense } from "react";
import { Outlet, useLocation } from "react-router";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import Footer from "./Footer";
import ErrorBoundary from "./ErrorBoundary";
import PageLoading from "./PageLoading";

function Layout() {
  const location = useLocation();

  return (
    <div className="flex min-h-screen bg-[#09090B] text-white">

      {/* Dark Sidebar */}
      <Sidebar />

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col bg-[#09090B]">

        {/* Top Navbar */}
        <Navbar />

        {/* Page Content: a render error in one page keeps the navigation working,
            and the boundary resets when the user moves to another page. */}
        <main className="flex-1 bg-[#09090B] p-6 text-white">
          <ErrorBoundary resetKey={location.pathname}>
            <Suspense fallback={<PageLoading />}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </main>

        {/* Footer */}
        <Footer />

      </div>
    </div>
  );
}

export default Layout;
