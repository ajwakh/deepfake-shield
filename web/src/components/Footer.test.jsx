import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import Footer from "./Footer";

describe("Footer Component", () => {
  it("renders the footer successfully", () => {
    render(<Footer />);

    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  it("displays copyright information", () => {
    render(<Footer />);

    expect(screen.getByText(/DeepFake Shield/i)).toBeInTheDocument();
  });
});