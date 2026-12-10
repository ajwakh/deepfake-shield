import { useRef, useState } from "react";
import { Link } from "react-router";
import {
  AudioLines,
  UploadCloud,
  FileAudio,
  ShieldCheck,
  ArrowLeft,
  X,
  Mic,
  ScanSearch,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import usePreviewUrl from "../hooks/usePreviewUrl";

function AudioDetection() {
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const inputRef = useRef(null);
  const audioUrl = usePreviewUrl(file);

  function handleFile(selectedFile) {
    setError("");
    setResult(null);

    if (!selectedFile) return;

    const allowedTypes = [
      "audio/mpeg",
      "audio/wav",
      "audio/mp4",
      "audio/x-m4a",
      "audio/aac",
      "audio/ogg",
      "audio/webm",
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setFile(null);
      setError(
        "Please select an MP3, WAV, M4A, AAC, OGG, or WebM audio file."
      );
      return;
    }

    if (selectedFile.size > 25 * 1024 * 1024) {
      setFile(null);
      setError("Audio size must be less than 25 MB.");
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
    // A real AI voice detection model will be connected later.
    window.setTimeout(() => {
      setResult({
        label: "Uncertain",
        confidence: 76,
        explanation:
          "This is a sample demonstration result. No AI model has analyzed this audio yet.",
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
          className="mb-5 inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-orange-400"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="mb-3 flex items-center gap-2 text-orange-400">
          <AudioLines size={22} />
          <span className="text-sm font-semibold tracking-wider">
            AUDIO ANALYSIS
          </span>
        </div>

        <h1 className="text-3xl font-bold text-white">
          AI Voice & Audio Detection
        </h1>

        <p className="mt-2 text-zinc-400">
          Upload an audio recording to prepare it for AI-generated voice
          and voice-cloning analysis.
        </p>
      </div>

      {/* Main Upload Card */}
      <div className="mx-auto max-w-4xl rounded-2xl border border-zinc-800 bg-[#18181B] p-6 shadow-xl md:p-8">

        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-500/15 text-orange-400">
            <Mic size={32} />
          </div>

          <h2 className="text-xl font-bold text-white">
            Upload Your Audio
          </h2>

          <p className="mt-2 text-sm text-zinc-400">
            Supported formats: MP3, WAV, M4A, AAC, OGG, WebM
          </p>

          <p className="text-xs text-zinc-500">
            Maximum file size: 25 MB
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
              ? "border-orange-500 bg-orange-500/10"
              : "border-zinc-700 bg-[#09090B] hover:border-orange-500"
          }`}
        >
          <UploadCloud
            size={44}
            className="mx-auto mb-4 text-orange-400"
          />

          <p className="font-semibold text-white">
            Drag and drop your audio here
          </p>

          <p className="my-2 text-sm text-zinc-500">
            or select a recording from your computer
          </p>

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="mt-2 rounded-xl bg-orange-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-orange-700"
          >
            Browse Audio
          </button>

          <label htmlFor="audio-file-input" className="sr-only">
            Choose an audio file
          </label>
          <input
            id="audio-file-input"
            ref={inputRef}
            type="file"
            accept="audio/mpeg,audio/wav,audio/mp4,audio/x-m4a,audio/aac,audio/ogg,audio/webm"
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

        {/* Selected Audio */}
        {file && (
          <div className="mt-7 rounded-xl border border-zinc-700 bg-[#09090B] p-5">

            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <FileAudio
                  size={25}
                  className="shrink-0 text-orange-400"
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
                aria-label="Remove audio"
                className="rounded-lg p-2 text-zinc-400 transition hover:bg-red-500/10 hover:text-red-400"
              >
                <X size={19} />
              </button>
            </div>

            <audio
              controls
              className="w-full"
              src={audioUrl}
            >
              Your browser does not support audio playback.
            </audio>

            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="mt-4 text-sm font-semibold text-orange-400 transition hover:text-orange-300"
            >
              Replace Audio
            </button>
          </div>
        )}

        {/* Analyze Button */}
        <button
          type="button"
          onClick={handleAnalyze}
          disabled={!file || analyzing}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 py-3.5 font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-400"
        >
          <ScanSearch size={19} />
          {analyzing ? "Preparing Analysis..." : "Analyze Audio"}
        </button>

        {/* Loading Indicator */}
        {analyzing && (
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-zinc-700">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-orange-500" />
          </div>
        )}

        {/* Demonstration Result: announced by screen readers when it appears */}
        <div aria-live="polite" aria-atomic="true">
        {analyzing && <p className="sr-only">Analysing the audio…</p>}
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
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-orange-500/20 bg-orange-500/10 p-4">
          <ShieldCheck
            size={20}
            className="mt-0.5 shrink-0 text-orange-400"
          />

          <p className="text-sm leading-6 text-orange-200">
            This page currently demonstrates audio uploading and playback.
            Actual AI voice detection will be connected when the backend
            and trained model are developed.
          </p>
        </div>
      </div>

      <p className="mx-auto mt-5 max-w-3xl text-center text-xs text-zinc-500">
        Detection results are estimates, not proof. AI analysis may not always be accurate.
      </p>
    </div>
  );
}

export default AudioDetection;