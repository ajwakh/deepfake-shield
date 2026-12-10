import { screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { Route, Routes } from "react-router";
import ScanResult from "./ScanResult";
import { renderWithProviders, signInAs, DEMO_USER } from "../test/utils";

describe("Scan result page", () => {
  it("shows a scan from the API and announces it in a live region", async () => {
    signInAs(DEMO_USER);
    // Take a real id from the mock API's list of the user's scans.
    const list = await fetch("http://localhost:8000/api/scans", {
      headers: { Authorization: "Bearer mock-token-1" },
    }).then((r) => r.json());
    const completed = list.items.find((s) => s.status === "completed");

    renderWithProviders(
      <Routes>
        <Route path="/scans/:id" element={<ScanResult />} />
      </Routes>,
      { route: `/scans/${completed.id}` }
    );

    expect(await screen.findByRole("heading", { name: "Scan Result" })).toBeInTheDocument();
    const region = screen.getByTestId("result-live-region");
    expect(region).toHaveAttribute("aria-live", "polite");
    expect(region).toHaveTextContent(/^Result ready: (Real|Uncertain|Likely Fake), score \d+%\.$/);
  });

  it("says when a scan does not exist", async () => {
    signInAs(DEMO_USER);
    renderWithProviders(
      <Routes>
        <Route path="/scans/:id" element={<ScanResult />} />
      </Routes>,
      { route: "/scans/00000000-0000-0000-0000-000000000000" }
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(/not found/i);
  });
});
