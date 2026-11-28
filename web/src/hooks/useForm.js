// web/src/hooks/useForm.js
// Custom hook: keeps form values and errors in state.
import { useState } from "react";

export default function useForm(initialValues) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});

  // One handler for every input: it uses the input's name attribute.
  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    // Clear the error for a field as soon as the user edits it.
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  function reset() {
    setValues(initialValues);
    setErrors({});
  }

  return { values, errors, setErrors, handleChange, reset };
}