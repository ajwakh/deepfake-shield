// web/src/pages/admin/AdminModels.jsx
import { useActivateModel, useModelVersions } from "../../hooks/useAdmin";
import { formatDateTime, formatMetric } from "../../lib/format";

const METRICS = [
  { key: "metric_accuracy", text: "Accuracy" },
  { key: "metric_precision", text: "Precision" },
  { key: "metric_recall", text: "Recall" },
  { key: "metric_f1", text: "F1" },
  { key: "metric_auc", text: "AUC" },
];

export default function AdminModels() {
  const { data, isPending, isError, error } = useModelVersions();
  const activate = useActivateModel();

  if (isPending) return <p role="status" className="text-zinc-400">Loading model versions…</p>;
  if (isError) return <p role="alert" className="text-red-400">{error.message}</p>;

  return (
    <div>
      <p className="mb-4 text-sm text-zinc-400">
        Exactly one version is active. New scans use the active version and its thresholds.
        Metrics were measured on a test set the model never saw.
      </p>

      <ul className="space-y-4">
        {data.map((model) => (
          <li
            key={model.id}
            className={`rounded-2xl border p-5 ${
              model.is_active ? "border-green-500/40 bg-green-500/5" : "border-zinc-800 bg-[#18181B]"
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">{model.version}</h2>
                <p className="text-sm text-zinc-400">
                  {model.architecture}, released {formatDateTime(model.released_at)}
                </p>
              </div>
              {model.is_active ? (
                <span className="rounded-full border border-green-500/30 bg-green-500/10 px-3 py-1 text-xs font-semibold text-green-400">
                  Active
                </span>
              ) : (
                <button
                  type="button"
                  disabled={activate.isPending}
                  onClick={() => activate.mutate(model.id)}
                  aria-label={`Activate ${model.version}`}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
                >
                  Activate
                </button>
              )}
            </div>

            <p className="mt-3 text-sm text-zinc-300">
              Thresholds: below <strong>{model.threshold_real}</strong> is Real, from {model.threshold_real} up to{" "}
              {model.threshold_fake} is Uncertain, <strong>{model.threshold_fake}</strong> or above is Likely Fake.
            </p>

            <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {METRICS.map((metric) => (
                <div key={metric.key} className="rounded-xl border border-zinc-800 bg-[#09090B] p-3">
                  <dt className="text-xs text-zinc-500">{metric.text}</dt>
                  <dd className="mt-1 text-sm font-semibold text-white">{formatMetric(model[metric.key])}</dd>
                </div>
              ))}
            </dl>

            {model.notes && <p className="mt-3 text-xs text-zinc-500">{model.notes}</p>}
          </li>
        ))}
      </ul>

      {activate.isError && <p role="alert" className="mt-3 text-sm text-red-400">{activate.error.message}</p>}
    </div>
  );
}
