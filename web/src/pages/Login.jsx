
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  ShieldCheck,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ScanSearch,
} from "lucide-react";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  function handleLogin(event) {
    event.preventDefault();

    if (!email.trim() || !password.trim()) {
      setError("Please enter your email and password.");
      return;
    }

    setError("");

    // Temporary frontend demo login.
    // Real authentication will be connected to FastAPI later.
    localStorage.setItem("token", "demo-token");

    navigate("/");
  }

  return (
    <div className="flex min-h-[75vh] items-center justify-center bg-[#09090B] px-4 py-10 text-white">
      <div className="w-full max-w-md">

        {/* Logo and Branding */}
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-500/30 bg-blue-500/10">
            <ShieldCheck size={34} className="text-blue-400" />
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white">
            DeepFake <span className="text-blue-400">Shield</span>
          </h1>

          <p className="mt-2 text-sm text-zinc-400">
            AI-Powered Digital Content Security
          </p>
        </div>

        {/* Login Card */}
        <div className="rounded-2xl border border-zinc-800 bg-[#18181B] p-7 shadow-2xl sm:p-8">

          <div className="mb-7">
            <h2 className="text-2xl font-bold text-white">
              Welcome Back
            </h2>

            <p className="mt-2 text-sm text-zinc-400">
              Login to access your security dashboard.
            </p>
          </div>

          <form onSubmit={handleLogin}>

            {/* Email */}
            <div className="mb-5">
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-zinc-300"
              >
                Email Address
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-zinc-700 bg-[#09090B] px-4 transition focus-within:border-blue-500">
                <Mail size={19} className="shrink-0 text-zinc-500" />

                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Enter your email"
                  autoComplete="email"
                  required
                  className="w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-zinc-600"
                />
              </div>
            </div>

            {/* Password */}
            <div className="mb-5">
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-zinc-300"
              >
                Password
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-zinc-700 bg-[#09090B] px-4 transition focus-within:border-blue-500">
                <LockKeyhole size={19} className="shrink-0 text-zinc-500" />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-zinc-600"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="text-zinc-500 transition hover:text-blue-400"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <p
                role="alert"
                className="mb-4 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-400"
              >
                {error}
              </p>
            )}

            {/* Login Button */}
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 font-semibold text-white transition hover:bg-blue-700"
            >
              Login to Dashboard
              <ArrowRight size={19} />
            </button>
          </form>

          {/* Register Link */}
          <p className="mt-7 text-center text-sm text-zinc-400">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-blue-400 transition hover:text-blue-300"
            >
              Create Account
            </Link>
          </p>
        </div>

        {/* Security Information */}
        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-zinc-500">
          <ScanSearch size={16} className="text-green-400" />
          Secure Digital Content Protection
        </div>

        <p className="mt-3 text-center text-xs text-zinc-600">
          Demo login only. Real authentication will be added with the backend.
        </p>
      </div>
    </div>
  );
}

export default Login;
