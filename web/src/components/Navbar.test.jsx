
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import Navbar from "./Navbar";

describe("Navbar Component", () => {
  it("renders the navbar successfully", () => {
    render(<Navbar />);

    expect(
      screen.getByRole("banner")
    ).toBeInTheDocument();
  });

  it("displays the dashboard title", () => {
    render(<Navbar />);

    expect(
      screen.getByText("AI Security Dashboard")
    ).toBeInTheDocument();
  });

  it("displays the notifications button", () => {
    render(<Navbar />);

    expect(
      screen.getByRole("button", { name: "Notifications" })
    ).toBeInTheDocument();
  });
});
