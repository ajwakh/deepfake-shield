
import { render, screen } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MemoryRouter, Routes, Route } from "react-router";
import ProtectedRoute from "./ProtectedRoute";
import useAuth from "../hooks/useAuth";

vi.mock("../hooks/useAuth", () => ({
  default: vi.fn(),
}));

describe("ProtectedRoute Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("redirects to login when user is not authenticated", () => {
    useAuth.mockReturnValue({
      isAuthenticated: false,
      isAdmin: false,
    });

    render(
      <MemoryRouter initialEntries={["/scan"]}>
        <Routes>
          <Route path="/login" element={<h1>Login Page</h1>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/scan" element={<h1>Scan Page</h1>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText("Login Page")).toBeInTheDocument();
  });

  it("allows access when user is authenticated", () => {
    useAuth.mockReturnValue({
      isAuthenticated: true,
      isAdmin: false,
    });

    render(
      <MemoryRouter initialEntries={["/scan"]}>
        <Routes>
          <Route path="/login" element={<h1>Login Page</h1>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/scan" element={<h1>Scan Page</h1>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText("Scan Page")).toBeInTheDocument();
  });
});
