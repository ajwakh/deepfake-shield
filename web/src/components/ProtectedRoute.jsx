
import { Navigate, Outlet, useLocation } from "react-router";
import useAuth from "../hooks/useAuth";

function ProtectedRoute({ requireAdmin = false }) {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();
  const location = useLocation();

  // Wait until the saved session has been verified.
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090B]">
        <p className="text-sm text-zinc-400">
          Verifying your session...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
