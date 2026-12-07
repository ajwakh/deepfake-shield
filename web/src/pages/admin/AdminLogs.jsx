// web/src/pages/admin/AdminLogs.jsx
import { useState } from "react";
import Pagination from "../../components/Pagination";
import { useAdminLogs } from "../../hooks/useAdmin";
import { formatDateTime } from "../../lib/format";

const PAGE_SIZE = 20; // the API's default page size for logs

export default function AdminLogs() {
  const [page, setPage] = useState(1);
  const { data, isPending, isError, error } = useAdminLogs(page);

  if (isPending) return <p role="status" className="text-zinc-400">Loading logs…</p>;
  if (isError) return <p role="alert" className="text-red-400">{error.message}</p>;

  return (
    <div>
      <p className="mb-4 text-sm text-zinc-400">
        Actions taken by admins and the system. Logs never contain files, faces or passwords.
      </p>

      {data.items.length === 0 ? (
        <p className="text-sm text-zinc-400">Nothing has been logged yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-[#18181B]">
          <table className="w-full min-w-[600px] text-left text-sm">
            <caption className="sr-only">Audit log</caption>
            <thead className="border-b border-zinc-800 text-xs uppercase tracking-wider text-zinc-500">
              <tr>
                <th scope="col" className="px-4 py-3">When</th>
                <th scope="col" className="px-4 py-3">Who</th>
                <th scope="col" className="px-4 py-3">Action</th>
                <th scope="col" className="px-4 py-3">Target</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((entry) => (
                <tr key={entry.id} className="border-b border-zinc-800 last:border-0">
                  <td className="px-4 py-3 text-zinc-400">{formatDateTime(entry.created_at)}</td>
                  <td className="px-4 py-3 text-zinc-300">{entry.actor}</td>
                  <td className="px-4 py-3 font-mono text-xs text-blue-300">{entry.action}</td>
                  <td className="break-all px-4 py-3 text-zinc-400">{entry.target || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} pageSize={PAGE_SIZE} total={data.total} onPageChange={setPage} />
    </div>
  );
}
