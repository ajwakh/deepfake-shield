// web/src/pages/LoginPage.jsx
import { useState } from "react";
import useForm from "../hooks/useForm";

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

export default function LoginPage() {
  const { values, errors, setErrors, handleChange } = useForm({
    email: "",
    password: "",
  });
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event) {
    event.preventDefault(); // stop the browser reloading the page
    const found = validateLogin(values);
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
      <h1 className="mb-4 text-2xl font-semibold">Sign in</h1>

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

        <button
          type="submit"
          className="rounded bg-green-600 px-4 py-2 font-medium text-white"
        >
          Sign in
        </button>

        {submitted && (
          <p className="text-sm text-green-700">
            Looks good. The sign-in request is added in Week 4.
          </p>
        )}
      </form>
    </main>
  );
}