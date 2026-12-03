// web/src/pages/Login.jsx
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import useForm from "../hooks/useForm";
import useAuth from "../hooks/useAuth";

function validateLogin(values) {
  const errors = {};
  if (!/^\S+@\S+\.\S+$/.test(values.email)) {
    errors.email = "Enter a valid email address.";
  }
  if (!values.password) {
    errors.password = "Enter your password.";
  }
  return errors;
}

export default function Login() {
  const { values, errors, setErrors, handleChange } = useForm({
    email: "",
    password: "",
  });
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser reloading the page
    setFormError("");

    const found = validateLogin(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await login(values.email, values.password);
      // Go back to the page the user wanted, or to the scan page.
      navigate(location.state?.from ?? "/scan", { replace: true });
    } catch (error) {
      setFormError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="mb-4 text-2xl font-semibold">Sign in</h1>

      {location.state?.registered && (
        <p role="status" className="mb-4 text-sm text-green-500">
          Account created. Please sign in.
        </p>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={values.email}
            onChange={handleChange}
            className="mt-1 w-full rounded border border-zinc-600 bg-white p-2 text-black"
          />
          {errors.email && (
            <p role="alert" className="mt-1 text-sm text-red-500">
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            value={values.password}
            onChange={handleChange}
            className="mt-1 w-full rounded border border-zinc-600 bg-white p-2 text-black"
          />
          {errors.password && (
            <p role="alert" className="mt-1 text-sm text-red-500">
              {errors.password}
            </p>
          )}
        </div>

        {formError && (
          <p role="alert" className="text-sm text-red-500">
            {formError}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="rounded bg-green-600 px-4 py-2 font-medium text-white disabled:opacity-60"
        >
          {submitting ? "Signing in..." : "Sign in"}
        </button>

        <p className="text-sm text-zinc-400">
          No account yet?{" "}
          <Link to="/register" className="text-green-500 underline">
            Create one
          </Link>
        </p>
      </form>
    </main>
  );
}