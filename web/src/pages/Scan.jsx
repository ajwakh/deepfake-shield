
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import {
  Image,
  UploadCloud,
  ShieldCheck,
  X,
  ScanSearch,
  FileImage,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
} from "lucide-react";

function Scan() {
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState("");
  const [dragging, setDragging] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }

    const url = URL.createObjectURL(file);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  function handleFile(selectedFile) {
    setError("");
    setResult(null);

    if (!selectedFile) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(selectedFile.type)) {
      setFile(null);
      setError("Please select a JPG, PNG, or WebP image.");
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setFile(null);
      setError("Image size must not exceed 10 MB.");
      return;
    }

    setFile(selectedFile);
  }

  function handleFileChange(event) {
    handleFile(event.target.files?.[0]);
    event.target.value = "";
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragging(false);
    handleFile(event.dataTransfer.files?.[0]);
  }

  function removeFile() {
    setFile(null);
    setResult(null);
    setError("");

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  function handleAnalyze() {
    if (!file || analyzing) return;

    setAnalyzing(true);
    setResult(null);

    // Frontend demonstration only.
    // A real AI model will be connected later.
    window.setTimeout(() => {
      setResult({
        label: "Uncertain",
        confidence: 76,
        explanation:
          "This is a sample demonstration result. No AI model has analyzed this image yet.",
      });

      setAnalyzing(false);
    }, 1500);
  }

  return (
    <div className="min-h-screen bg-[#09090B] p-5 text-white md:p-8">

      {/* Page Heading */}
      <div className="mb-8">
        <Link
          to="/"
          className="mb-5 inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-blue-400"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="mb-3 flex items-center gap-2 text-blue-400">
          <Image size={21} />
          <span className="text-sm font-semibold tracking-wider">
            IMAGE ANALYSIS
          </span>
        </div>

        <h1 className="text-3xl font-bold text-white">
          Image Deepfake Detection
        </h1>

        <p className="mt-2 text-zinc-400">
          Upload an image to prepare it for authenticity analysis.
        </p>
      </div>

      {/* Upload Card */}
      <div className="mx-auto max-w-4xl rounded-2xl border border-zinc-800 bg-[#18181B] p-6 shadow-xl md:p-8">

        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-400">
            <ScanSearch size={32} />
          </div>

          <h2 className="text-xl font-bold text-white">
            Upload Your Image
          </h2>

          <p className="mt-2 text-sm text-zinc-400">
            Supported formats: JPG, JPEG, PNG, WebP
          </p>

          <p className="text-xs text-zinc-500">
            Maximum file size: 10 MB
          </p>
        </div>

        {/* Drag and Drop Area */}
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`rounded-2xl border-2 border-dashed p-8 text-center transition md:p-12 ${
            dragging
              ? "border-blue-500 bg-blue-500/10"
              : "border-zinc-700 bg-[#09090B] hover:border-blue-500"
          }`}
        >
          <UploadCloud
            className="mx-auto mb-4 text-blue-400"
            size={44}
          />

          <p className="font-semibold text-white">
            Drag and drop your image here
          </p>

          <p className="my-2 text-sm text-zinc-500">
            or browse files from your computer
          </p>

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="mt-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Browse Images
          </button>

          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {/* Error Message */}
        {error && (
          <p
            role="alert"
            className="mt-4 flex items-center gap-2 text-sm text-red-400"
          >
            <AlertCircle size={18} />
            {error}
          </p>
        )}

        {/* Image Preview */}
        {file && (
          <div className="mt-7 rounded-xl border border-zinc-700 bg-[#09090B] p-5">

            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <FileImage
                  size={25}
                  className="shrink-0 text-blue-400"
                />

                <div>
                  <p className="break-all text-sm font-semibold text-white">
                    {file.name}
                  </p>

                  <p className="text-xs text-zinc-400">
                    {(file.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={removeFile}
                aria-label="Remove image"
                className="rounded-lg p-2 text-zinc-400 transition hover:bg-red-500/10 hover:text-red-400"
              >
                <X size={19} />
              </button>
            </div>

            <img
              src={preview}
              alt={`Preview of ${file.name}`}
              className="max-h-80 w-full rounded-xl bg-zinc-900 object-contain"
            />

            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="mt-4 text-sm font-semibold text-blue-400 transition hover:text-blue-300"
            >
              Replace Image
            </button>
          </div>
        )}

        {/* Analyze Button */}
        <button
          type="button"
          onClick={handleAnalyze}
          disabled={!file || analyzing}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-400"
        >
          <ScanSearch size={19} />

          {analyzing ? "Preparing Analysis..." : "Analyze Image"}
        </button>

        {/* Loading Indicator */}
        {analyzing && (
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-zinc-700">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-blue-500" />
          </div>
        )}

        {/* Demonstration Result */}
        {result && (
          <div className="mt-7 rounded-xl border border-amber-500/30 bg-amber-500/10 p-5">

            <div className="mb-3 flex items-center gap-2 text-amber-400">
              <AlertCircle size={22} />
              <h3 className="font-bold">
                Demonstration Result
              </h3>
            </div>

            <p className="text-lg font-bold text-amber-300">
              {result.label}
            </p>

            <p className="mt-2 text-sm text-amber-200">
              Sample confidence score: {result.confidence}%
            </p>

            <p className="mt-3 text-sm leading-6 text-amber-100">
              {result.explanation}
            </p>

            <div className="mt-4 flex items-center gap-2 text-xs text-amber-300">
              <CheckCircle2 size={16} />
              Frontend demonstration completed
            </div>
          </div>
        )}

        {/* Information Notice */}
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-blue-500/20 bg-blue-500/10 p-4">
          <ShieldCheck
            className="mt-0.5 shrink-0 text-blue-400"
            size={20}
          />

          <p className="text-sm leading-6 text-blue-200">
            This page currently demonstrates image uploading and preview.
            Actual AI detection will be connected when the backend is developed.
          </p>
        </div>
      </div>

      <p className="mt-5 text-center text-xs text-zinc-500">
        Detection results are estimates, not proof. AI analysis may not always be accurate.
      </p>
    </div>
  );
}

export default Scan;
