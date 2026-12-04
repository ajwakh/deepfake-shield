// web/src/components/AuthProvider.jsx
// Keeps the signed-in user and token for the whole app.
// The token lives in sessionStorage (cleared when the tab closes),
// never in localStorage.
import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api, setAuthToken, setUnauthorizedHandler } from "../lib/api";

// The context lives here, next to its provider, on purpose.
// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext(null);

const TOKEN_KEY = "df_token";
const USER_KEY = "df_user";

function readSession() {
  try {
    const token = sessionStorage.getItem(TOKEN_KEY);
    const user = JSON.parse(sessionStorage.getItem(USER_KEY) ?? "null");
    if (token && user) return { token, user };
  } catch {
    // ignore a damaged value and start signed out
  }
  return { token: null, user: null };
}

export default function AuthProvider({ children }) {
  const queryClient = useQueryClient();

  const [session, setSession] = useState(() => {
    const saved = readSession();
    setAuthToken(saved.token); // api.js must know the token before any request
    return saved;
  });

  const logout = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    setAuthToken(null);
    queryClient.clear(); // never show one user's cached data to the next
    setSession({ token: null, user: null });
  }, [queryClient]);

  // A 401 from the API means the token is invalid or expired: sign out.
  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  const login = useCallback(async (email, password) => {
    const data = await api.login({ email, password });
    sessionStorage.setItem(TOKEN_KEY, data.access_token);
    sessionStorage.setItem(USER_KEY, JSON.stringify(data.user));
    setAuthToken(data.access_token);
    setSession({ token: data.access_token, user: data.user });
    return data.user;
  }, []);

  const value = useMemo(
    () => ({
      user: session.user,
      token: session.token,
      isAuthenticated: Boolean(session.token),
      isAdmin: session.user?.role === "admin",
      login,
      logout,
    }),
    [session, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}