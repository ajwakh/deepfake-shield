import { screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import Navbar from "./Navbar";
import { renderWithProviders, signInAs, DEMO_USER } from "../test/utils";

describe("Navbar Component", () => {
  it("renders the navbar successfully", () => {
    renderWithProviders(<Navbar />);
    expect(screen.getByRole("banner")).toBeInTheDocument();
  });

  it("displays the dashboard title", () => {
    renderWithProviders(<Navbar />);
    expect(screen.getByText("AI Security Dashboard")).toBeInTheDocument();
  });

  it("displays the notifications button", () => {
    renderWithProviders(<Navbar />);
    expect(screen.getByRole("button", { name: "Notifications" })).toBeInTheDocument();
  });

  it("shows sign in and register links to a visitor", () => {
    renderWithProviders(<Navbar />);
    expect(screen.getByRole("link", { name: "Sign in" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Register" })).toBeInTheDocument();
  });

  it("shows the user's name and a sign out button when signed in", () => {
    signInAs(DEMO_USER);
    renderWithProviders(<Navbar />);
    expect(screen.getByText("Demo User")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /sign out/i })).toBeInTheDocument();
  });

  it("gives the search field an accessible label", () => {
    renderWithProviders(<Navbar />);
    expect(screen.getByLabelText("Search")).toBeInTheDocument();
  });
});
