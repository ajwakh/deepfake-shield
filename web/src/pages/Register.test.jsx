import { screen, fireEvent } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { Route, Routes } from "react-router";
import Register from "./Register";
import { renderWithProviders } from "../test/utils";

function renderRegister() {
  return renderWithProviders(
    <Routes>
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<h1>Login page</h1>} />
    </Routes>,
    { route: "/register" }
  );
}

function fill(label, value) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

describe("Register page", () => {
  it("checks the password length and that both passwords match", async () => {
    renderRegister();
    fill("Name", "Ada");
    fill("Email", "ada@example.test");
    fill("Password", "short");
    fill("Confirm password", "different");
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByText("Password must be at least 10 characters.")).toBeInTheDocument();
    expect(screen.getByText("Passwords do not match.")).toBeInTheDocument();
  });

  it("creates an account and sends the person to sign in", async () => {
    renderRegister();
    fill("Name", "Ada Lovelace");
    fill("Email", `ada-${Date.now()}@example.test`);
    fill("Password", "a-long-password-1");
    fill("Confirm password", "a-long-password-1");
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByRole("heading", { name: "Login page" })).toBeInTheDocument();
  });

  it("refuses an email that is already registered", async () => {
    renderRegister();
    fill("Name", "Someone");
    fill("Email", "user@example.test");
    fill("Password", "a-long-password-1");
    fill("Confirm password", "a-long-password-1");
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));
    expect(await screen.findByText(/already exists/i)).toBeInTheDocument();
  });
});
