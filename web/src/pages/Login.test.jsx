import { screen, fireEvent } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { Route, Routes } from "react-router";
import Login from "./Login";
import { renderWithProviders } from "../test/utils";

function renderLogin() {
  return renderWithProviders(
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/scan" element={<h1>Scan page</h1>} />
    </Routes>,
    { route: "/login" }
  );
}

function fill(label, value) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

describe("Login page", () => {
  it("shows field errors and does not submit an empty form", async () => {
    renderLogin();
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByText("Enter a valid email address.")).toBeInTheDocument();
    expect(screen.getByText("Enter your password.")).toBeInTheDocument();
  });

  it("shows the API's message for a wrong password", async () => {
    renderLogin();
    fill("Email", "user@example.test");
    fill("Password", "wrong-password-123");
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByText("That email and password do not match.")).toBeInTheDocument();
  });

  it("signs in the demo user and goes to the scan page", async () => {
    renderLogin();
    fill("Email", "user@example.test");
    fill("Password", "demo-pass-1234");
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("heading", { name: "Scan page" })).toBeInTheDocument();
    expect(sessionStorage.getItem("df_token")).toBe("mock-token-1");
    expect(localStorage.getItem("df_token")).toBeNull(); // never in localStorage
  });
});
