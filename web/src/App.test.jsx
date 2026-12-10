// Integration tests: the real routes, providers and the mock API, for both roles.
import { screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { AppRoutes } from "./App";
import { renderWithProviders, signInAs, DEMO_ADMIN, DEMO_USER } from "./test/utils";

describe("App routes", () => {
  it("loads admin pages lazily (React.lazy), not as static imports", () => {
    const source = readFileSync(resolve(__dirname, "App.jsx"), "utf8");
    for (const page of ["Admin", "AdminStats", "AdminUsers", "AdminLogs", "AdminModels"]) {
      expect(source).toMatch(new RegExp(`const ${page} = lazy\\(`));
      expect(source).not.toMatch(new RegExp(`^import ${page} from`, "m"));
    }
  });

  it("shows a loading message, then the admin dashboard, to an admin", async () => {
    signInAs(DEMO_ADMIN);
    renderWithProviders(<AppRoutes />, { route: "/admin" });
    expect(screen.getByText("Loading page…")).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Admin Dashboard" })).toBeInTheDocument();
    expect(await screen.findByText("Scans per day")).toBeInTheDocument();
  });

  it("loads the admin users tab for an admin", async () => {
    signInAs(DEMO_ADMIN);
    renderWithProviders(<AppRoutes />, { route: "/admin/users" });
    expect(await screen.findByText("user@example.test")).toBeInTheDocument();
  });

  it("sends a normal user who opens /admin to the scan page instead", async () => {
    signInAs(DEMO_USER);
    renderWithProviders(<AppRoutes />, { route: "/admin" });
    expect(await screen.findByRole("heading", { name: "Scan a file" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Admin Dashboard" })).not.toBeInTheDocument();
  });

  it("sends a visitor to sign in when they open a protected page", async () => {
    renderWithProviders(<AppRoutes />, { route: "/history" });
    expect(await screen.findByRole("heading", { name: "Sign in" })).toBeInTheDocument();
  });

  it("shows the not found page for an unknown address", async () => {
    renderWithProviders(<AppRoutes />, { route: "/no-such-page" });
    expect(await screen.findByText("Page Not Found")).toBeInTheDocument();
  });
});
