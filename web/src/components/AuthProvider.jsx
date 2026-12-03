
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useQueryClient } from "@tanstack/react-query";
import {
  api,
  setAuthToken,
  setUnauthorizedHandler,
} from "../lib/api";

export const AuthContext = createContext(null);

const TOKEN_KEY = "df_token";
const USER_KEY = "df_user";

function readSession() {
  try {
    const token = sessionStorage.getItem(TOKEN_KEY);
    const user = JSON.parse(sessionStorage.getItem(USER_KEY) ?? "null");

    if (token && user) {
      return { token, user };
    }
  } catch {
    // Ignore damaged session data.
  }

  return { token: null, user: null };
}

export default function AuthProvider({ children }) {
  const queryClient = useQueryClient();

  const [session, setSession] = useState(() => {
    const saved = readSession();
    setAuthToken(saved.token);
    return saved;
  });

  const [isLoading, setIsLoading] = useState(
    () => Boolean(readSession().token)
  );

  const logout = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);

    setAuthToken(null);
    queryClient.clear();

    setSession({ token: null, user: null });
    setIsLoading(false);
  }, [queryClient]);

  // Automatically log out when the API returns 401.
  useEffect(() => {
    setUnauthorizedHandler(logout);

    return () => setUnauthorizedHandler(null);
  }, [logout]);

  // Verify the saved token with the backend.
  useEffect(() => {
    if (!session.token) {
      setIsLoading(false);
      return;
    }

    let active = true;

    async function verifySession() {
      setIsLoading(true);

      try {
        const user = await api.me();

        if (!active) return;

        sessionStorage.setItem(USER_KEY, JSON.stringify(user));

        setSession((current) => ({
          ...current,
          user,
        }));
      } catch {
        // A 401 automatically triggers logout in api.js.
        // Other network errors do not erase the saved session.
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    verifySession();

    return () => {
      active = false;
    };
  }, [session.token]);

  const login = useCallback(async (email, password) => {
    const data = await api.login({ email, password });

    sessionStorage.setItem(TOKEN_KEY, data.access_token);
    sessionStorage.setItem(USER_KEY, JSON.stringify(data.user));

    setAuthToken(data.access_token);

    setSession({
      token: data.access_token,
      user: data.user,
    });

    return data.user;
  }, []);

  const value = useMemo(
    () => ({
      user: session.user,
      token: session.token,
      isAuthenticated: Boolean(session.token),
      isAdmin: session.user?.role === "admin",
      isLoading,
      login,
      logout,
    }),
    [session, isLoading, login, logout]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
