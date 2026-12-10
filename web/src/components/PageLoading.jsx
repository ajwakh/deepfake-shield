// Shown while a lazily loaded page (the admin area) is downloading.
export default function PageLoading() {
  return (
    <p role="status" aria-live="polite" className="p-6 text-zinc-400">
      Loading page…
    </p>
  );
}
