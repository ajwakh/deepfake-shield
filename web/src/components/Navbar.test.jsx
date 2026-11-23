import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import Navbar from "./Navbar";

describe("Navbar Component", () => {
  it("renders the navbar successfully", () => {
    render(<Navbar />);

    expect(screen.getByRole("navigation")).toBeInTheDocument();
  });

  it("displays the DeepFake Shield title", () => {
    render(<Navbar />);

    expect(screen.getByText(/DeepFake Shield/i)).toBeInTheDocument();
  });
});