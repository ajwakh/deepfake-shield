// web/src/pages/History.jsx
import { useState } from "react";
import { Link } from "react-router";
import { AudioLines, Download, Image, Trash2, Video } from "lucide-react";
import Pagination from "../components/Pagination";
import ScanBadge from "../components/ScanBadge";
import useDownloadReport from "../hooks/useDownloadReport";
import { useDeleteScan, useScans } from "../hooks/useScans";
import { formatDateTime, formatScore } from "../lib/format";

const PAGE_SIZE = 10;
const TYPE_ICONS = { image: Image, video: Video };

const FILTERS = [
  { value: "", text: "All results" },
  { value: "real", text: "Real" },
  { value: "uncertain", text: "Uncertain" },
  { value: "likely_fake", text: "Likely Fake" },
];

export default function History() {
  const [page, setPage] = useState(1);
  const [label, setLabel] = useState("");
  const [confirmId, setConfirmId] = useState(null); // the scan waiting for "Yes, delete"

  const { data, isPending, isError, error } = useScans({
    page,
    pageSize: PAGE_SIZE,
    label: label || undefined,
  });
  const download = useDownloadReport();
  const remove = useDeleteScan();

  function handleFilter(event) {
    setLabel(event.target.value);
    setPage(1);
    setConfirmId(null);
  }

  function handleDelete(scanId) {
    remove.mutate(scanId, {
      onSuccess: () => {
        setConfirmId(null);
        // Deleted the last row of a later page: go back one page.
        if (data.items.length === 1 && page > 1) setPage(page - 1);
      },
    });
  }

  const iconButton =
    "inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-2.5 py-1.5 text-xs text-zinc-300 transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Scan History</h1>
          <p className="mt-2 text-sm text-zinc-400">Your scans, newest first.</p>
        </div>
        <div>
          <label htmlFor="label-filter" className="mb-1 block text-xs text-zinc-500">
            Show
          </label>
          <select
            id="label-filter"
            value={label}
            onChange={handleFilter}
            className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white"
          >
            {FILTERS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.text}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isPending && <p role="status" className="text-zinc-400">Loading your scans…</p>}

      {isError && (
        <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error.message}
        </p>
      )}

      {data && data.items.length === 0 && (
        <div className="rounded-2xl border border-zinc-800 bg-[#18181B] p-10 text-center">
          <p className="text-zinc-300">
            {label ? "No scans with this result." : "You have not scanned anything yet."}
          </p>
          <Link to="/scan" className="mt-4 inline-block text-sm font-semibold text-blue-400 underline">
            Scan a file
          </Link>
        </div>
      )}

      {data && data.items.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-[#18181B]">
            <table className="w-full min-w-[640px] text-left text-sm">
              <caption className="sr-only">Your scans</caption>
              <thead className="border-b border-zinc-800 text-xs uppercase tracking-wider text-zinc-500">
                <tr>
                  <th scope="col" className="px-4 py-3">File</th>
                  <th scope="col" className="px-4 py-3">Result</th>
                  <th scope="col" className="px-4 py-3">Score</th>
                  <th scope="col" className="px-4 py-3">Date</th>
                  <th scope="col" className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((scan) => {
                  const TypeIcon = TYPE_ICONS[scan.media_type] ?? AudioLines;
                  const downloading = download.isPending && download.variables === scan.id;
                  return (
                    <tr key={scan.id} className="border-b border-zinc-800 last:border-0">
                      <td className="px-4 py-3">
                        <Link
                          to={`/scans/${scan.id}`}
                          className="inline-flex items-center gap-2 font-medium text-white hover:text-blue-400"
                        >
                          <TypeIcon size={16} className="shrink-0 text-zinc-400" />
                          <span className="break-all">{scan.original_name}</span>
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <ScanBadge scan={scan} />
                      </td>
                      <td className="px-4 py-3 text-zinc-300">{formatScore(scan.score)}</td>
                      <td className="px-4 py-3 text-zinc-400">{formatDateTime(scan.created_at)}</td>
                      <td className="px-4 py-3">
                        {confirmId === scan.id ? (
                          <div className="flex items-center justify-end gap-2">
                            <span className="text-xs text-zinc-400">Delete?</span>
                            <button
                              type="button"
                              onClick={() => handleDelete(scan.id)}
                              disabled={remove.isPending}
                              className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                            >
                              Yes, delete
                            </button>
                            <button type="button" onClick={() => setConfirmId(null)} className={iconButton}>
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => download.mutate(scan.id)}
                              disabled={scan.status !== "completed" || downloading}
                              aria-label={`Download PDF report for ${scan.original_name}`}
                              className={iconButton}
                            >
                              <Download size={14} />
                              {downloading ? "Preparing…" : "PDF"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmId(scan.id)}
                              aria-label={`Delete ${scan.original_name}`}
                              className={`${iconButton} hover:text-red-400`}
                            >
                              <Trash2 size={14} />
                              Delete
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {(download.isError || remove.isError) && (
            <p role="alert" className="mt-3 text-sm text-red-400">
              {download.error?.message ?? remove.error?.message}
            </p>
          )}

          <Pagination page={page} pageSize={PAGE_SIZE} total={data.total} onPageChange={setPage} />
        </>
      )}

      <p className="mt-6 text-center text-xs text-zinc-500">This result is an estimate, not proof.</p>
    </div>
  );
}
