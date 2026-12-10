
import { useRef, useState } from "react";
import { Link } from "react-router";
import {
  Video,
  UploadCloud,
  FileVideo,
  ShieldCheck,
  ArrowLeft,
  X,
  ScanSearch,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import usePreviewUrl from "../hooks/usePreviewUrl";

function VideoDetection() {
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const inputRef = useRef(null);

  // One preview URL per file, released when the file changes (no memory leak).
  const videoUrl = usePreviewUrl(file);

  function handleFile(selectedFile) {
    setError("");
    setResult(null);

    if (!selectedFile) return;

    const allowedTypes = [
      "video/mp4",
      "video/webm",
      "video/quicktime",
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setFile(null);
      setError("Please select an MP4, WebM, or MOV video.");
      return;
    }

    if (selectedFile.size > 50 * 1024 * 1024) {
      setFile(null);
      setError("Video size must be 50 MB or less.");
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
    setError("");
    setResult(null);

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
          "This is a sample demonstration result. No AI model has analyzed this video yet.",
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
          className="mb-5 inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-purple-400"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="mb-3 flex items-center gap-2 text-purple-400">
          <Video size={22} />
          <span className="text-sm font-semibold tracking-wider">
            VIDEO ANALYSIS
          </span>
        </div>

        <h1 className="text-3xl font-bold text-white">
          Video Deepfake Detection
        </h1>

        <p className="mt-2 text-zinc-400">
          Upload a video to prepare it for authenticity analysis.
        </p>
      </div>

      {/* Main Upload Card */}
      <div className="mx-auto max-w-4xl rounded-2xl border border-zinc-800 bg-[#18181B] p-6 shadow-xl md:p-8">

        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-500/15 text-purple-400">
            <ScanSearch size={32} />
          </div>

          <h2 className="text-xl font-bold text-white">
            Upload Your Video
          </h2>

          <p className="mt-2 text-sm text-zinc-400">
            Supported formats: MP4, WebM, MOV
          </p>

          <p className="text-xs text-zinc-500">
            Maximum file size: 100 MB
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
              ? "border-purple-500 bg-purple-500/10"
              : "border-zinc-700 bg-[#09090B] hover:border-purple-500"
          }`}
        >
          <UploadCloud
            size={44}
            className="mx-auto mb-4 text-purple-400"
          />

          <p className="font-semibold text-white">
            Drag and drop your video here
          </p>

          <p className="my-2 text-sm text-zinc-500">
            or select a video from your computer
          </p>

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="mt-2 rounded-xl bg-purple-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-purple-700"
          >
            Browse Videos
          </button>

          <label htmlFor="video-file-input" className="sr-only">
            Choose a video file
          </label>
          <input
            id="video-file-input"
            ref={inputRef}
            type="file"
            accept="video/mp4,video/webm,video/quicktime"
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

        {/* Selected Video */}
        {file && (
          <div className="mt-7 rounded-xl border border-zinc-700 bg-[#09090B] p-5">

            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <FileVideo
                  size={25}
                  className="shrink-0 text-purple-400"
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
                aria-label="Remove video"
                className="rounded-lg p-2 text-zinc-400 transition hover:bg-red-500/10 hover:text-red-400"
              >
                <X size={19} />
              </button>
            </div>

            <video
              controls
              className="max-h-80 w-full rounded-xl bg-black"
              src={videoUrl ?? undefined}
            >
              Your browser does not support video playback.
            </video>

            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="mt-4 text-sm font-semibold text-purple-400 transition hover:text-purple-300"
            >
              Replace Video
            </button>
          </div>
        )}

        {/* Analyze Button */}
        <button
          type="button"
          onClick={handleAnalyze}
          disabled={!file || analyzing}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-purple-600 py-3.5 font-semibold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-400"
        >
          <ScanSearch size={19} />
          {analyzing ? "Preparing Analysis..." : "Analyze Video"}
        </button>

        {/* Loading Indicator */}
        {analyzing && (
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-zinc-700">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-purple-500" />
          </div>
        )}

        {/* Demonstration Result: announced by screen readers when it appears */}
        <div aria-live="polite" aria-atomic="true">
        {analyzing && <p className="sr-only">Analysing the video…</p>}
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
        </div>

        {/* Information Notice */}
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-purple-500/20 bg-purple-500/10 p-4">
          <ShieldCheck
            className="mt-0.5 shrink-0 text-purple-400"
            size={20}
          />

          <p className="text-sm leading-6 text-purple-200">
            This page currently demonstrates video uploading and preview.
            Actual AI detection will be connected when the backend is developed.
          </p>
        </div>
      </div>

      <p className="mx-auto mt-5 max-w-3xl text-center text-xs text-zinc-500">
        Detection results are estimates, not proof. AI analysis may not always be accurate.
      </p>
    </div>
  );
}

export default VideoDetection;
