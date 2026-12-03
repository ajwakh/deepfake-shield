// web/src/pages/Register.jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import useForm from "../hooks/useForm";
import { api } from "../lib/api";

function validateRegister(values) {
  const errors = {};
  if (values.name.trim().length < 2) {
    errors.name = "Enter your name (at least 2 characters).";
  }
  if (!/^\S+@\S+\.\S+$/.test(values.email)) {
    errors.email = "Enter a valid email address.";
  }
  if (values.password.length < 10) {
    errors.password = "Password must be at least 10 characters.";
  }
  if (values.confirm !== values.password) {
    errors.confirm = "Passwords do not match.";
  }
  return errors;
}

export default function Register() {
  const { values, errors, setErrors, handleChange } = useForm({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser reloading the page
    setFormError("");

    const found = validateRegister(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await api.register({
        name: values.name.trim(),
        email: values.email,
        password: values.password,
      });
      navigate("/login", { state: { registered: true } });
    } catch (error) {
      setFormError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass =
    "mt-1 w-full rounded border border-zinc-600 bg-white p-2 text-black";

  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="mb-4 text-2xl font-semibold">Create an account</h1>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium">
            Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            value={values.name}
            onChange={handleChange}
            className={inputClass}
          />
          {errors.name && (
            <p role="alert" className="mt-1 text-sm text-red-500">
              {errors.name}
            </p>
          )}
        </div>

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
            className={inputClass}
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
            className={inputClass}
          />
          {errors.password && (
            <p role="alert" className="mt-1 text-sm text-red-500">
              {errors.password}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="confirm" className="block text-sm font-medium">
            Confirm password
          </label>
          <input
            id="confirm"
            name="confirm"
            type="password"
            value={values.confirm}
            onChange={handleChange}
            className={inputClass}
          />
          {errors.confirm && (
            <p role="alert" className="mt-1 text-sm text-red-500">
              {errors.confirm}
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
          {submitting ? "Creating account..." : "Create account"}
        </button>

        <p className="text-sm text-zinc-400">
          Already have an account?{" "}
          <Link to="/login" className="text-green-500 underline">
            Sign in
          </Link>
        </p>
      </form>
    </main>
  );
}