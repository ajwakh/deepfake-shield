// web/src/pages/admin/AdminStats.jsx
import { useState } from "react";
import { useAdminStats } from "../../hooks/useAdmin";

const RANGES = [7, 30, 90];

const LABEL_ROWS = [
  { key: "real", text: "Real", bar: "bg-green-500" },
  { key: "uncertain", text: "Uncertain", bar: "bg-yellow-500" },
  { key: "likely_fake", text: "Likely Fake", bar: "bg-red-500" },
];

function BarRow({ name, value, max, barClass = "bg-blue-500" }) {
  const width = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="w-28 shrink-0 text-zinc-400">{name}</span>
      <div className="h-3 flex-1 overflow-hidden rounded-full bg-zinc-800">
        <div className={`h-full rounded-full ${barClass}`} style={{ width: `${width}%` }} />
      </div>
      <span className="w-8 text-right font-semibold text-white">{value}</span>
    </div>
  );
}

export default function AdminStats() {
  const [days, setDays] = useState(30);
  const { data, isPending, isError, error } = useAdminStats(days);

  if (isPending) return <p role="status" className="text-zinc-400">Loading statistics…</p>;
  if (isError) return <p role="alert" className="text-red-400">{error.message}</p>;

  const totals = [
    { name: "Users", value: data.totals.users },
    { name: "Scans", value: data.totals.scans },
    { name: "Completed", value: data.totals.completed },
    { name: "Failed", value: data.totals.failed },
  ];
  const labelMax = Math.max(...LABEL_ROWS.map((row) => data.by_label[row.key]), 0);
  const dayMax = Math.max(...data.by_day.map((row) => row.scans), 0);

  return (
    <div className="space-y-6">
      <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {totals.map((item) => (
          <div key={item.name} className="rounded-2xl border border-zinc-800 bg-[#18181B] p-5">
            <dt className="text-xs uppercase tracking-wider text-zinc-500">{item.name}</dt>
            <dd className="mt-2 text-3xl font-bold text-white">{item.value}</dd>
          </div>
        ))}
      </dl>

      <section className="rounded-2xl border border-zinc-800 bg-[#18181B] p-5">
        <h2 className="mb-4 font-semibold text-white">Results by label</h2>
        <div className="space-y-3">
          {LABEL_ROWS.map((row) => (
            <BarRow key={row.key} name={row.text} value={data.by_label[row.key]} max={labelMax} barClass={row.bar} />
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-800 bg-[#18181B] p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-semibold text-white">Scans per day</h2>
          <div>
            <label htmlFor="stats-range" className="sr-only">
              Time range
            </label>
            <select
              id="stats-range"
              value={days}
              onChange={(event) => setDays(Number(event.target.value))}
              className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-sm text-white"
            >
              {RANGES.map((range) => (
                <option key={range} value={range}>
                  Last {range} days
                </option>
              ))}
            </select>
          </div>
        </div>
        {data.by_day.length === 0 ? (
          <p className="text-sm text-zinc-400">No scans in this period.</p>
        ) : (
          <div className="space-y-3">
            {data.by_day.map((row) => (
              <BarRow key={row.day} name={row.day} value={row.scans} max={dayMax} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
