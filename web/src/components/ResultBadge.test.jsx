import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import ResultBadge from "./ResultBadge";

describe("ResultBadge Component", () => {
  it("displays Real result", () => {
    render(<ResultBadge result="real" />);
    expect(screen.getByText("Real")).toBeInTheDocument();
  });

  it("displays Uncertain result", () => {
    render(<ResultBadge result="uncertain" />);
    expect(screen.getByText("Uncertain")).toBeInTheDocument();
  });

  it("displays Likely Fake result", () => {
    render(<ResultBadge result="likely_fake" />);
    expect(screen.getByText("Likely Fake")).toBeInTheDocument();
  });
});