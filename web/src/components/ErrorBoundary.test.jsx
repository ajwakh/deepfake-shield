import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import ErrorBoundary from "./ErrorBoundary";

let shouldThrow = true;
function Flaky() {
  if (shouldThrow) throw new Error("render failed");
  return <p>Page content</p>;
}

describe("ErrorBoundary", () => {
  let spy;
  beforeEach(() => {
    shouldThrow = true;
    // React logs caught render errors; keep the test output clean.
    spy = vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => spy.mockRestore());

  it("renders its children when nothing goes wrong", () => {
    shouldThrow = false;
    render(<ErrorBoundary><Flaky /></ErrorBoundary>);
    expect(screen.getByText("Page content")).toBeInTheDocument();
  });

  it("catches a render error and shows a friendly alert", () => {
    render(<ErrorBoundary><Flaky /></ErrorBoundary>);
    expect(screen.getByRole("alert")).toHaveTextContent("Something went wrong");
    expect(screen.queryByText("render failed")).not.toBeInTheDocument(); // no raw error text
  });

  it("recovers when the user presses Try again", async () => {
    render(<ErrorBoundary><Flaky /></ErrorBoundary>);
    shouldThrow = false;
    screen.getByRole("button", { name: "Try again" }).click();
    expect(await screen.findByText("Page content")).toBeInTheDocument();
  });

  it("resets when the resetKey changes (the user navigated)", async () => {
    const { rerender } = render(<ErrorBoundary resetKey="/a"><Flaky /></ErrorBoundary>);
    expect(screen.getByRole("alert")).toBeInTheDocument();
    shouldThrow = false;
    rerender(<ErrorBoundary resetKey="/b"><Flaky /></ErrorBoundary>);
    expect(await screen.findByText("Page content")).toBeInTheDocument();
  });

  it("uses a custom fallback when one is given", () => {
    render(<ErrorBoundary fallback={<p>Custom fallback</p>}><Flaky /></ErrorBoundary>);
    expect(screen.getByText("Custom fallback")).toBeInTheDocument();
  });
});
