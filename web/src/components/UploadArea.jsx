// web/src/components/UploadArea.jsx
import { useState } from "react";
import { ACCEPT, validateFile } from "../lib/uploadRules";
import usePreviewUrl from "../hooks/usePreviewUrl";

export default function UploadArea({ onSelect, onClear, disabled = false }) {
  const [file, setFile] = useState(null);
  const [error, setError] = useState(null);
  const [dragging, setDragging] = useState(false);
  const previewUrl = usePreviewUrl(file);

  async function handleFile(candidate) {
    if (!candidate) return;

    const problem = await validateFile(candidate);
    if (problem) {
      setError(problem);
      setFile(null);
      if (onClear) onClear();
      return;
    }

    setError(null);
    setFile(candidate);
    if (onSelect) onSelect(candidate);
  }

  function handleDragOver(event) {
    event.preventDefault(); // required, or the browser will not allow a drop
    if (!disabled) setDragging(true);
  }

  function handleDragLeave() {
    setDragging(false);
  }

  function handleDrop(event) {
    event.preventDefault(); // stop the browser opening the file
    setDragging(false);
    if (disabled) return;
    handleFile(event.dataTransfer.files[0]);
  }

  function handleInputChange(event) {
    handleFile(event.target.files[0]);
    event.target.value = ""; // lets the user pick the same file again
  }

  function removeFile() {
    setFile(null);
    setError(null);
    if (onClear) onClear();
  }

  const isVideo = file && file.type.startsWith("video/");

  return (
    <section aria-label="Upload a file">
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={
          "rounded-lg border-2 border-dashed p-8 text-center " +
          (dragging ? "border-green-500 bg-green-500/10" : "border-gray-500")
        }
      >
        <p className="mb-3">Drag and drop an image or video here, or</p>

        <label
          htmlFor="file-input"
          className="inline-block cursor-pointer rounded bg-green-600 px-4 py-2 font-medium text-white"
        >
          Choose a file
        </label>
        <input
          id="file-input"
          type="file"
          accept={ACCEPT}
          onChange={handleInputChange}
          disabled={disabled}
          className="sr-only"
        />

        <p className="mt-3 text-sm text-gray-400">
          Images: JPEG, PNG, WebP up to 10 MB. Videos: MP4, WebM, MOV up to 50
          MB and 30 seconds.
        </p>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-500">
          {error}
        </p>
      )}

      {file && previewUrl && (
        <div className="mt-4">
          {isVideo ? (
            <video
              src={previewUrl}
              controls
              className="max-h-80 w-full rounded"
            />
          ) : (
            <img
              src={previewUrl}
              alt="Preview of the selected file"
              className="max-h-80 rounded"
            />
          )}
          <p className="mt-2 text-sm">{file.name}</p>
          <button
            type="button"
            onClick={removeFile}
            disabled={disabled}
            className="mt-2 rounded border px-3 py-1 text-sm"
          >
            Remove file
          </button>
        </div>
      )}
    </section>
  );
}