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
