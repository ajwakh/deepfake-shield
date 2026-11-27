
import { Link } from "react-router";
import { ShieldAlert, ArrowLeft } from "lucide-react";

function NotFound() {
  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center bg-[#09090B] px-6 text-center">
      <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-blue-500/10">
        <ShieldAlert size={48} className="text-blue-400" />
      </div>

      <h1 className="text-7xl font-extrabold text-white">404</h1>

      <h2 className="mt-4 text-2xl font-bold text-white">
        Page Not Found
      </h2>

      <p className="mt-3 max-w-md text-sm leading-6 text-zinc-400">
        Sorry! The page you are looking for does not exist
        or may have been moved.
      </p>

      <Link
        to="/"
        className="mt-8 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
      >
        <ArrowLeft size={18} />
        Back to Dashboard
      </Link>
    </div>
  );
}

export default NotFound;
