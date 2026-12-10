// web/src/lib/format.js
// Small helpers to show dates and numbers the same way everywhere.

export function formatDateTime(iso) {
  if (!iso) return "-";
  return new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

// 0.87 -> "87%"
export function formatScore(score) {
  return score === null || score === undefined ? "-" : `${Math.round(score * 100)}%`;
}

// 0.9134 -> "0.913", or a note when the number was never measured.
export function formatMetric(value) {
  return value === null || value === undefined ? "Not measured" : value.toFixed(3);
}

const LABEL_TEXT = { real: "Real", uncertain: "Uncertain", likely_fake: "Likely Fake" };

// One sentence for screen readers, read out by an aria-live region whenever
// a scan's status changes (queued -> processing -> completed or failed).
export function describeScanStatus(scan) {
  if (!scan) return "";
  switch (scan.status) {
    case "queued":
      return "Scan queued. Waiting to start.";
    case "processing":
      return "Analysing the file.";
    case "failed":
      return `Scan failed. ${scan.error ?? ""}`.trim();
    case "completed":
      return `Result ready: ${LABEL_TEXT[scan.label] ?? "Uncertain"}, score ${formatScore(scan.score)}.`;
    default:
      return "";
  }
}
