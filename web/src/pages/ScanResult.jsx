
import { useParams, Link } from "react-router";
import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Image,
  Video,
  AudioLines,
  FileSearch,
  ArrowLeft,
  ScanSearch,
  Info,
} from "lucide-react";

function ScanResult() {
  const { id } = useParams();

  // Temporary demonstration result.
  // Real results will come from the AI backend later.
  const result = {
    id: id,
    fileName: "sample_image.jpg",
    type: "Image",
    status: "Likely Fake",
    confidence: 87,
    explanation:
      "This is a demonstration result. No AI model has analyzed this file yet. Real analysis will be connected through the backend.",
    date: "2026-11-28",
  };

  function getResultStyle(status) {
    if (status === "Real") {
      return {
        text: "text-green-400",
        background: "bg-green-500/10",
        border: "border-green-500/20",
        icon: CheckCircle2,
        title: "No manipulation indicators in this demo result",
      };
    }

    if (status === "Likely Fake") {
      return {
        text: "text-red-400",
        background: "bg-red-500/10",
        border: "border-red-500/20",
        icon: AlertTriangle,
        title: "Potential manipulation indicated in this demo result",
      };
    }

    return {
      text: "text-yellow-400",
      background: "bg-yellow-500/10",
      border: "border-yellow-500/20",
      icon: Info,
      title: "The result is uncertain",
    };
  }

  function getTypeIcon(type) {
    if (type === "Image") return Image;
    if (type === "Video") return Video;
    return AudioLines;
  }

  function getTypeColor(type) {
    if (type === "Image") return "text-blue-400 bg-blue-500/10";
    if (type === "Video") return "text-purple-400 bg-purple-500/10";
    return "text-orange-400 bg-orange-500/10";
  }

  const resultStyle = getResultStyle(result.status);
  const ResultIcon = resultStyle.icon;
  const TypeIcon = getTypeIcon(result.type);

  return (
    <div className="mx-auto min-h-screen max-w-4xl bg-[#09090B] text-white">

      {/* Back Link */}
      <Link
        to="/history"
        className="mb-6 inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-blue-400"
      >
        <ArrowLeft size={18} />
        Back to Scan History
      </Link>

      {/* Page Heading */}
      <div className="mb-8">
        <div className="mb-3 flex items-center gap-2 text-blue-400">
          <ShieldCheck size={22} />
          <span className="text-sm font-semibold tracking-wider">
            DETECTION REPORT
          </span>
        </div>

        <h1 className="text-3xl font-bold text-white">
          Scan Result
        </h1>

        <p className="mt-2 text-sm text-zinc-400">
          Analysis report for scan #{id}
        </p>
      </div>

      {/* Result Card */}
      <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-[#18181B] shadow-xl">

        {/* Card Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 p-6">
          <div>
            <h2 className="text-lg font-bold text-white">
              Analysis Summary
            </h2>

            <p className="mt-1 text-sm text-zinc-400">
              Detection report details
            </p>
          </div>

          <div className="rounded-xl bg-blue-500/10 p-3">
            <ScanSearch size={24} className="text-blue-400" />
          </div>
        </div>

        <div className="p-6 sm:p-8">

          {/* File Information */}
          <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-zinc-800 bg-[#09090B] p-4">
              <p className="mb-3 text-xs uppercase tracking-wider text-zinc-500">
                File Name
              </p>

              <div className="flex items-center gap-3">
                <FileSearch size={21} className="text-zinc-400" />

                <span className="break-all text-sm font-semibold text-white">
                  {result.fileName}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-[#09090B] p-4">
              <p className="mb-3 text-xs uppercase tracking-wider text-zinc-500">
                Detection Type
              </p>

              <div className="flex items-center gap-3">
                <span className={`rounded-lg p-2 ${getTypeColor(result.type)}`}>
                  <TypeIcon size={20} />
                </span>

                <span className="text-sm font-semibold text-white">
                  {result.type} Detection
                </span>
              </div>
            </div>
          </div>

          {/* Detection Result */}
          <div className="mb-7">
            <p className="mb-3 text-sm font-semibold text-zinc-300">
              Detection Result
            </p>

            <div className={`flex items-center gap-4 rounded-xl border p-5 ${resultStyle.background} ${resultStyle.border}`}>
              <ResultIcon size={32} className={resultStyle.text} />

              <div>
                <h3 className={`text-xl font-bold ${resultStyle.text}`}>
                  {result.status}
                </h3>

                <p className="mt-1 text-sm text-zinc-400">
                  {resultStyle.title}
                </p>
              </div>
            </div>
          </div>

          {/* Confidence Score */}
          <div className="mb-7 rounded-xl border border-zinc-800 bg-[#09090B] p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-white">
                  Confidence Score
                </h3>

                <p className="mt-1 text-xs text-zinc-500">
                  Demonstration value only
                </p>
              </div>

              <span className="text-2xl font-bold text-blue-400">
                {result.confidence}%
              </span>
            </div>

            <div
              className="h-3 w-full overflow-hidden rounded-full bg-zinc-800"
              role="progressbar"
              aria-label="Demo confidence score"
              aria-valuenow={result.confidence}
              aria-valuemin="0"
              aria-valuemax="100"
            >
              <div
                className="h-full rounded-full bg-blue-500 transition-all"
                style={{ width: `${result.confidence}%` }}
              />
            </div>
          </div>

          {/* Explanation */}
          <div className="mb-7 rounded-xl border border-blue-500/20 bg-blue-500/5 p-5">
            <div className="mb-3 flex items-center gap-2">
              <Info size={20} className="text-blue-400" />

              <h3 className="font-bold text-white">
                Detection Explanation
              </h3>
            </div>

            <p className="text-sm leading-7 text-zinc-400">
              {result.explanation}
            </p>
          </div>

          {/* Date */}
          <div className="mb-7">
            <p className="text-xs text-zinc-500">
              Scan Date
            </p>

            <p className="mt-1 text-sm font-medium text-zinc-300">
              {result.date}
            </p>
          </div>

          {/* Disclaimer */}
          <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle
                size={20}
                className="mt-0.5 shrink-0 text-yellow-400"
              />

              <div>
                <h3 className="text-sm font-semibold text-yellow-400">
                  Important Notice
                </h3>

                <p className="mt-1 text-xs leading-6 text-zinc-400">
                  This is a demonstration report, not a real AI detection.
                  Detection results are estimates, not proof. AI analysis may
                  not always be accurate.
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/scan"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
            >
              <Image size={18} />
              Scan Another Image
            </Link>

            <Link
              to="/video-detection"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-zinc-700 px-5 py-3 font-semibold text-zinc-300 transition hover:bg-zinc-800"
            >
              <Video size={18} />
              Video Detection
            </Link>

            <Link
              to="/audio-detection"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-zinc-700 px-5 py-3 font-semibold text-zinc-300 transition hover:bg-zinc-800"
            >
              <AudioLines size={18} />
              Audio Detection
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ScanResult;
