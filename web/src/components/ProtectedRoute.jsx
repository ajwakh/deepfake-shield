// web/src/components/ProtectedRoute.jsx
// Route guard used in App.jsx.
//   <Route element={<ProtectedRoute />}>               signed-in users only
//   <Route element={<ProtectedRoute requireAdmin />}>  admins only
// (The API enforces this too. Hiding a page is never the protection.)
import { Navigate, Outlet, useLocation } from "react-router";
import useAuth from "../hooks/useAuth";

export default function ProtectedRoute({ requireAdmin = false }) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    // Remember the page the visitor wanted, so Login can send them back.
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (requireAdmin && user?.role !== "admin") {
    return <Navigate to="/scan" replace />;
  }

  return <Outlet />;
}