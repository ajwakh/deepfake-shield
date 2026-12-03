// web/src/hooks/useAuth.js
// Custom hook: read the signed-in user and the login/logout functions.
import { useContext } from "react";
import { AuthContext } from "../components/AuthProvider";

export default function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>.");
  }
  return context;
}