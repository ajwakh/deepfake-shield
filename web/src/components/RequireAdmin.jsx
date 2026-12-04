// web/src/components/RequireAdmin.jsx
// Route guard: only signed-in admins may see the pages inside it.
// (The API enforces this too. Hiding a page is never the protection.)
import { Navigate, Outlet, useLocation } from "react-router";
import useAuth from "../hooks/useAuth";

export default function RequireAdmin() {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (user?.role !== "admin") {
    return <Navigate to="/scan" replace />;
  }

  return <Outlet />;
}