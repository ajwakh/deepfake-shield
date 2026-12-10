// web/src/pages/Scan.jsx
import { Link } from "react-router";
import UploadArea from "../components/UploadArea";
import useScanFlow from "../hooks/useScanFlow";

const LABELS = {
  real: "Real",
  uncertain: "Uncertain",
  likely_fake: "Likely Fake",
};

export default function ScanPage() {
  const { state, select, clear, start } = useScanFlow();
  const busy = state.status === "uploading" || state.status === "analysing";

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="mb-4 text-2xl font-semibold">Scan a file</h1>

      <UploadArea onSelect={select} onClear={clear} disabled={busy} />

      {(state.status === "selected" || state.status === "failed") && (
        <button
          type="button"
          onClick={start}
          className="mt-4 rounded bg-green-600 px-4 py-2 font-medium text-white"
        >
          {state.status === "failed" ? "Try again" : "Start scan"}
        </button>
      )}

      {/* Screen readers announce everything that appears in this region:
          progress, errors and the final result. The region itself stays
          mounted so the announcement is not missed. */}
      <div aria-live="polite" aria-atomic="true" data-testid="scan-live-region">
      {state.status === "uploading" && (
        <p className="mt-4">Uploading…</p>
      )}

      {state.status === "analysing" && (
        <p className="mt-4">Analysing…</p>
      )}

      {state.status === "failed" && (
        <p className="mt-4 text-red-500">Scan failed: {state.error}</p>
      )}

      {state.status === "done" && state.result && (
        <section className="mt-6 rounded border p-4" aria-label="Scan result">
          <h2 className="text-lg font-semibold">
            Result: {LABELS[state.result.label]}
          </h2>
          <p className="mt-1">
            Score: {Math.round(state.result.score * 100)}%
          </p>
          <p className="mt-1">{state.result.explanation}</p>
          <p className="mt-2 text-sm text-gray-400">
            This result is an estimate, not proof.
          </p>
          <Link
            to={`/scans/${state.result.id}`}
            className="mt-3 inline-block text-sm text-green-500 underline"
          >
            View full result
          </Link>
        </section>
      )}
      </div>
    </main>
  );
}