// web/src/test/utils.jsx
// Shared helpers for Vitest: render a component inside the same providers
// the real app uses (router, TanStack Query and the AuthProvider).
import { render } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router";
import AuthProvider from "../components/AuthProvider";

export const DEMO_USER = { id: 1, name: "Demo User", email: "user@example.test", role: "user" };
export const DEMO_ADMIN = { id: 2, name: "Demo Admin", email: "admin@example.test", role: "admin" };

// Start a test already signed in, exactly as AuthProvider stores a session.
// The token format matches the mock API in src/mocks/handlers.js.
export function signInAs(user) {
  sessionStorage.setItem("df_token", `mock-token-${user.id}`);
  sessionStorage.setItem("df_user", JSON.stringify(user));
}

export function renderWithProviders(ui, { route = "/" } = {}) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

// Every input, select and textarea must have an accessible name:
// a <label for>, a wrapping <label>, aria-label or aria-labelledby.
export function unlabelledFields(container) {
  return [...container.querySelectorAll("input, select, textarea")].filter(
    (field) =>
      !(field.labels && field.labels.length > 0) &&
      !field.getAttribute("aria-label") &&
      !field.getAttribute("aria-labelledby")
  );
}
