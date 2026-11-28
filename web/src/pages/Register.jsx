// web/src/pages/RegisterPage.jsx
import { useState } from "react";
import useForm from "../hooks/useForm";

function validateRegister(values) {
  const errors = {};
  if (values.name.trim().length < 2) {
    errors.name = "Enter your name (at least 2 characters).";
  }
  if (!/^\S+@\S+\.\S+$/.test(values.email)) {
    errors.email = "Enter a valid email address.";
  }
  if (values.password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  }
  if (values.confirm !== values.password) {
    errors.confirm = "Passwords do not match.";
  }
  return errors;
}

export default function RegisterPage() {
  const { values, errors, setErrors, handleChange } = useForm({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event) {
    event.preventDefault(); // stop the browser reloading the page
    const found = validateRegister(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setSubmitted(false);
      return;
    }
    // Week 4: call the API here (through lib/api.js).
    setSubmitted(true);
  }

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
            className="mt-1 w-full rounded border p-2"
          />
          {errors.name && (
            <p role="alert" className="mt-1 text-sm text-red-600">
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
            className="mt-1 w-full rounded border p-2"
          />
          {errors.email && (
            <p role="alert" className="mt-1 text-sm text-red-600">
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
            className="mt-1 w-full rounded border p-2"
          />
          {errors.password && (
            <p role="alert" className="mt-1 text-sm text-red-600">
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
            className="mt-1 w-full rounded border p-2"
          />
          {errors.confirm && (
            <p role="alert" className="mt-1 text-sm text-red-600">
              {errors.confirm}
            </p>
          )}
        </div>

        <button
          type="submit"
          className="rounded bg-green-600 px-4 py-2 font-medium text-white"
        >
          Create account
        </button>

        {submitted && (
          <p className="text-sm text-green-700">
            Looks good. The register request is added in Week 4.
          </p>
        )}
      </form>
    </main>
  );
}