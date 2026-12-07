// web/src/components/ScanBadge.jsx
// Shows a scan's label (Real, Uncertain, Likely Fake) or, while it is not finished, its status.

const LABELS = {
  real: { text: "Real", style: "border-green-500/30 bg-green-500/10 text-green-400" },
  uncertain: { text: "Uncertain", style: "border-yellow-500/30 bg-yellow-500/10 text-yellow-400" },
  likely_fake: { text: "Likely Fake", style: "border-red-500/30 bg-red-500/10 text-red-400" },
};

const STATUSES = {
  queued: { text: "Queued", style: "border-zinc-600 bg-zinc-800 text-zinc-300" },
  processing: { text: "Processing", style: "border-blue-500/30 bg-blue-500/10 text-blue-400" },
  failed: { text: "Failed", style: "border-red-500/30 bg-red-500/10 text-red-400" },
};

const SIZES = {
  sm: "px-2.5 py-1 text-xs",
  lg: "px-4 py-2 text-lg",
};

export default function ScanBadge({ scan, size = "sm" }) {
  const item =
    scan.status === "completed"
      ? (LABELS[scan.label] ?? LABELS.uncertain)
      : (STATUSES[scan.status] ?? STATUSES.queued);

  return (
    <span
      className={`inline-block rounded-full border font-semibold ${SIZES[size]} ${item.style}`}
    >
      {item.text}
    </span>
  );
}
