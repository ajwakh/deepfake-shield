// web/src/pages/ScanResult.jsx
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {
  AlertTriangle,
  ArrowLeft,
  AudioLines,
  Download,
  FileSearch,
  Image,
  Info,
  ScanSearch,
  ShieldCheck,
  Trash2,
  Video,
} from "lucide-react";
import FrameChart from "../components/FrameChart";
import ScanBadge from "../components/ScanBadge";
import useDownloadReport from "../hooks/useDownloadReport";
import { useDeleteScan, useScan } from "../hooks/useScans";
import { describeScanStatus, formatDateTime, formatScore } from "../lib/format";

const TYPE_ICONS = { image: Image, video: Video };

// The bar and the score use the colour of the label.
const BAR_COLORS = {
  real: "bg-green-500",
  uncertain: "bg-yellow-500",
  likely_fake: "bg-red-500",
};

function BackLink() {
  return (
    <Link
      to="/history"
      className="mb-6 inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-blue-400"
    >
      <ArrowLeft size={18} />
      Back to Scan History
    </Link>
  );
}

function Notice({ children, tone = "info" }) {
  const styles =
    tone === "error"
      ? "border-red-500/30 bg-red-500/10 text-red-300"
      : "border-zinc-800 bg-[#18181B] text-zinc-300";
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`rounded-xl border p-5 text-sm ${styles}`}>
      {children}
    </div>
  );
}

export default function ScanResult() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  // Asks again every 2 seconds while the scan is queued or processing, then stops.
  const { data: scan, isPending, isError, error } = useScan(id, { poll: true });
  const download = useDownloadReport();
  const remove = useDeleteScan();

  if (isPending) {
    return (
      <div className="mx-auto max-w-4xl">
        <BackLink />
        <Notice>Loading the result…</Notice>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-4xl">
        <BackLink />
        <Notice tone="error">
          {error.status === 404 ? "This scan was not found. It may have been deleted." : error.message}
        </Notice>
      </div>
    );
  }

  const TypeIcon = TYPE_ICONS[scan.media_type] ?? AudioLines;
  const finished = scan.status === "completed";
  const frames = scan.frames ?? [];

  function handleDelete() {
    remove.mutate(scan.id, { onSuccess: () => navigate("/history") });
  }

  return (
    <div className="mx-auto max-w-4xl">
      <BackLink />

      {/* Always mounted, visually hidden: the page polls while a scan runs, and
          screen readers announce each change of status and the final result. */}
      <p aria-live="polite" aria-atomic="true" className="sr-only" data-testid="result-live-region">
        {describeScanStatus(scan)}
      </p>

      <div className="mb-8">
        <div className="mb-3 flex items-center gap-2 text-blue-400">
          <ShieldCheck size={22} />
          <span className="text-sm font-semibold tracking-wider">DETECTION REPORT</span>
        </div>
        <h1 className="text-3xl font-bold text-white">Scan Result</h1>
        <p className="mt-2 break-all text-sm text-zinc-400">Scan {scan.id}</p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-[#18181B] shadow-xl">
        <div className="flex items-center justify-between border-b border-zinc-800 p-6">
          <div>
            <h2 className="text-lg font-bold text-white">Analysis Summary</h2>
            <p className="mt-1 text-sm text-zinc-400">Scanned {formatDateTime(scan.created_at)}</p>
          </div>
          <div className="rounded-xl bg-blue-500/10 p-3">
            <ScanSearch size={24} className="text-blue-400" />
          </div>
        </div>

        <div className="p-6 sm:p-8">
          {/* File */}
          <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-zinc-800 bg-[#09090B] p-4">
              <p className="mb-3 text-xs uppercase tracking-wider text-zinc-500">File Name</p>
              <div className="flex items-center gap-3">
                <FileSearch size={21} className="text-zinc-400" />
                <span className="break-all text-sm font-semibold text-white">{scan.original_name}</span>
              </div>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-[#09090B] p-4">
              <p className="mb-3 text-xs uppercase tracking-wider text-zinc-500">Type</p>
              <div className="flex items-center gap-3">
                <span className="rounded-lg bg-blue-500/10 p-2 text-blue-400">
                  <TypeIcon size={20} />
                </span>
                <span className="text-sm font-semibold capitalize text-white">{scan.media_type}</span>
              </div>
            </div>
          </div>

          {/* Not finished yet */}
          {(scan.status === "queued" || scan.status === "processing") && (
            <div className="mb-7">
              <Notice>
                <span className="font-semibold text-white">
                  {scan.status === "queued" ? "Waiting to start…" : "Analysing…"}
                </span>{" "}
                This page updates by itself when the result is ready.
              </Notice>
            </div>
          )}

          {scan.status === "failed" && (
            <div className="mb-7">
              <Notice tone="error">{scan.error ?? "The scan failed."}</Notice>
            </div>
          )}

          {/* Result */}
          {finished && (
            <>
              <div className="mb-7">
                <p className="mb-3 text-sm font-semibold text-zinc-300">Detection Result</p>
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-[#09090B] p-5">
                  <ScanBadge scan={scan} size="lg" />
                  <p className="text-sm text-zinc-400">Model {scan.model_version ?? "-"}</p>
                </div>
              </div>

              <div className="mb-7 rounded-xl border border-zinc-800 bg-[#09090B] p-5">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-white">Score</h3>
                    <p className="mt-1 text-xs text-zinc-500">0% looks real, 100% looks manipulated</p>
                  </div>
                  <span className="text-2xl font-bold text-blue-400">{formatScore(scan.score)}</span>
                </div>
                {scan.score !== null && (
                  <div
                    className="h-3 w-full overflow-hidden rounded-full bg-zinc-800"
                    role="progressbar"
                    aria-label="Score"
                    aria-valuenow={Math.round(scan.score * 100)}
                    aria-valuemin="0"
                    aria-valuemax="100"
                  >
                    <div
                      className={`h-full rounded-full transition-all ${BAR_COLORS[scan.label] ?? "bg-blue-500"}`}
                      style={{ width: `${Math.round(scan.score * 100)}%` }}
                    />
                  </div>
                )}
              </div>

              <div className="mb-7 rounded-xl border border-blue-500/20 bg-blue-500/5 p-5">
                <div className="mb-3 flex items-center gap-2">
                  <Info size={20} className="text-blue-400" />
                  <h3 className="font-bold text-white">Explanation</h3>
                </div>
                <p className="text-sm leading-7 text-zinc-300">{scan.explanation}</p>
                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-xs text-zinc-500">Frames analysed</dt>
                    <dd className="font-semibold text-white">{scan.frames_analysed}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-zinc-500">Faces found</dt>
                    <dd className="font-semibold text-white">{scan.faces_found}</dd>
                  </div>
                </dl>
              </div>

              {frames.length > 1 && (
                <div className="mb-7 rounded-xl border border-zinc-800 bg-[#09090B] p-5">
                  <h3 className="mb-1 font-semibold text-white">Score per frame</h3>
                  <p className="mb-4 text-xs text-zinc-500">
                    Each bar is one frame, left to right in time. A dash means no face was found in that frame.
                  </p>
                  <FrameChart frames={frames} />
                </div>
              )}
            </>
          )}

          {/* The honesty sentence is always shown */}
          <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle size={20} className="mt-0.5 shrink-0 text-yellow-400" />
              <div>
                <h3 className="text-sm font-semibold text-yellow-400">Important Notice</h3>
                <p className="mt-1 text-sm leading-6 text-zinc-300">
                  This result is an estimate, not proof.
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          {(download.isError || remove.isError) && (
            <p role="alert" className="mt-6 text-sm text-red-400">
              {download.error?.message ?? remove.error?.message}
            </p>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            {finished && (
              <button
                type="button"
                onClick={() => download.mutate(scan.id)}
                disabled={download.isPending}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
              >
                <Download size={18} />
                {download.isPending ? "Preparing PDF…" : "Download PDF report"}
              </button>
            )}
            <Link
              to="/scan"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-zinc-700 px-5 py-3 font-semibold text-zinc-300 transition hover:bg-zinc-800"
            >
              <Image size={18} />
              Scan another file
            </Link>
          </div>

          <div className="mt-6 border-t border-zinc-800 pt-6">
            {confirmingDelete ? (
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-sm text-zinc-300">Delete this scan and its result for good?</p>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={remove.isPending}
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
                >
                  {remove.isPending ? "Deleting…" : "Yes, delete"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  className="rounded-lg border border-zinc-700 px-4 py-2 text-sm text-zinc-300 transition hover:bg-zinc-800"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                className="inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-red-400"
              >
                <Trash2 size={16} />
                Delete this scan
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
