import { describe, it, expect } from "vitest";
import { describeScanStatus, formatMetric, formatScore } from "./format";

describe("format helpers", () => {
  it("formats a score as a whole percentage", () => {
    expect(formatScore(0.874)).toBe("87%");
    expect(formatScore(null)).toBe("-");
  });

  it("formats a metric or says it was not measured", () => {
    expect(formatMetric(0.91344)).toBe("0.913");
    expect(formatMetric(undefined)).toBe("Not measured");
  });

  it("describes every scan status for screen readers", () => {
    expect(describeScanStatus({ status: "queued" })).toMatch(/queued/i);
    expect(describeScanStatus({ status: "processing" })).toMatch(/analysing/i);
    expect(describeScanStatus({ status: "failed", error: "No face found." })).toBe("Scan failed. No face found.");
    expect(describeScanStatus({ status: "completed", label: "real", score: 0.12 })).toBe(
      "Result ready: Real, score 12%."
    );
    expect(describeScanStatus(null)).toBe("");
  });
});
