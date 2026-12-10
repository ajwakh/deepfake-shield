import { screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import ScanPage from "./Scan";
import useScanFlow from "../hooks/useScanFlow";
import { renderWithProviders } from "../test/utils";

vi.mock("../hooks/useScanFlow", () => ({ default: vi.fn() }));

function withState(state) {
  useScanFlow.mockReturnValue({ state, select: vi.fn(), clear: vi.fn(), start: vi.fn() });
}

describe("Scan page announcements (aria-live)", () => {
  beforeEach(() => vi.clearAllMocks());

  it("has a polite live region even before anything happens", () => {
    withState({ status: "idle" });
    renderWithProviders(<ScanPage />);
    const region = screen.getByTestId("scan-live-region");
    expect(region).toHaveAttribute("aria-live", "polite");
    expect(region).toHaveAttribute("aria-atomic", "true");
    expect(region).toBeEmptyDOMElement();
  });

  it("announces progress while analysing", () => {
    withState({ status: "analysing" });
    renderWithProviders(<ScanPage />);
    expect(screen.getByTestId("scan-live-region")).toHaveTextContent("Analysing…");
  });

  it("announces the result inside the live region when the scan is done", () => {
    withState({
      status: "done",
      result: { id: "abc", label: "likely_fake", score: 0.87, explanation: "Blending at the jaw." },
    });
    renderWithProviders(<ScanPage />);
    const region = screen.getByTestId("scan-live-region");
    expect(region).toHaveTextContent("Result: Likely Fake");
    expect(region).toHaveTextContent("Score: 87%");
    expect(screen.getByRole("link", { name: "View full result" })).toHaveAttribute("href", "/scans/abc");
  });

  it("announces a failure", () => {
    withState({ status: "failed", error: "That file is too large." });
    renderWithProviders(<ScanPage />);
    expect(screen.getByTestId("scan-live-region")).toHaveTextContent("Scan failed: That file is too large.");
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });
});
