
import { Link } from "react-router";
import {
  Image,
  Video,
  AudioLines,
  ShieldCheck,
  ArrowRight,
  ScanSearch,
  Activity,
  LockKeyhole,
} from "lucide-react";

const detectionModules = [
  {
    title: "Image Detection",
    description: "Check images for AI-generated or manipulated content.",
    icon: Image,
    path: "/scan",
    color: "bg-blue-500/15 text-blue-400",
    accent: "border-blue-500/30",
    button: "bg-blue-600 hover:bg-blue-500",
    label: "Analyze Images",
  },
  {
    title: "Video Detection",
    description: "Analyze video content to identify possible deepfakes.",
    icon: Video,
    path: "/video-detection",
    color: "bg-purple-500/15 text-purple-400",
    accent: "border-purple-500/30",
    button: "bg-purple-600 hover:bg-purple-500",
    label: "Analyze Videos",
  },
  {
    title: "Audio Detection",
    description: "Check audio for AI-generated or cloned voices.",
    icon: AudioLines,
    path: "/audio-detection",
    color: "bg-orange-500/15 text-orange-400",
    accent: "border-orange-500/30",
    button: "bg-orange-600 hover:bg-orange-500",
    label: "Analyze Audio",
  },
];

function Home() {
  return (
    <div className="min-h-full space-y-8 bg-[#09090B] p-2 text-white md:p-4">

      {/* Welcome Section */}
      <section>
        <div className="mb-3 flex items-center gap-2 text-sm font-medium text-blue-400">
          <ShieldCheck size={19} />
          AI-Powered Media Protection
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-white">
          Welcome to DeepFake Shield
        </h1>

        <p className="mt-2 text-sm text-zinc-400">
          Detect manipulated images, videos, and audio with intelligent
          media analysis.
        </p>
      </section>

      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-blue-500/20 bg-gradient-to-r from-blue-950 via-[#111827] to-purple-950 p-7 shadow-xl md:p-9">
        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-blue-300">
              Your Digital Security Partner
            </p>

            <h2 className="text-2xl font-bold text-white md:text-3xl">
              Verify Media. Build Trust.
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-300">
              Protect yourself from digital deception. Select an analysis
              category and start checking your media.
            </p>

            <div className="mt-5 flex items-center gap-2 text-sm text-blue-300">
              <LockKeyhole size={17} />
              <span>Multimedia Deepfake Detection Platform</span>
            </div>
          </div>

          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/10">
            <ScanSearch size={42} className="text-blue-300" />
          </div>
        </div>
      </section>

      {/* Detection Cards */}
      <section>
        <div className="mb-6">
          <h2 className="text-xl font-bold text-white">
            Choose Detection Type
          </h2>
          <p className="mt-1 text-sm text-zinc-400">
            Select the media you want to analyze.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {detectionModules.map((module) => {
            const Icon = module.icon;

            return (
              <div
                key={module.title}
                className={`group rounded-2xl border ${module.accent} bg-[#18181B] p-6 shadow-lg transition duration-300 hover:-translate-y-1 hover:border-opacity-70 hover:shadow-2xl`}
              >
                <div className={`mb-5 flex h-14 w-14 items-center justify-center rounded-xl ${module.color}`}>
                  <Icon size={29} />
                </div>

                <h3 className="text-lg font-bold text-white">
                  {module.title}
                </h3>

                <p className="mt-3 min-h-12 text-sm leading-6 text-zinc-400">
                  {module.description}
                </p>

                <Link
                  to={module.path}
                  className={`mt-6 flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold text-white transition ${module.button}`}
                >
                  {module.label}
                  <ArrowRight size={18} />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* Security Information */}
      <section className="grid gap-5 md:grid-cols-2">
        <div className="flex items-center gap-4 rounded-2xl border border-zinc-800 bg-[#18181B] p-5">
          <div className="rounded-xl bg-green-500/10 p-3">
            <Activity size={25} className="text-green-400" />
          </div>
          <div>
            <h3 className="font-semibold text-white">Detection Modules</h3>
            <p className="mt-1 text-sm text-zinc-400">
              Image, video and audio sections available.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-zinc-800 bg-[#18181B] p-5">
          <div className="rounded-xl bg-blue-500/10 p-3">
            <ShieldCheck size={25} className="text-blue-400" />
          </div>
          <div>
            <h3 className="font-semibold text-white">Media Protection</h3>
            <p className="mt-1 text-sm text-zinc-400">
              Review media before trusting its content.
            </p>
          </div>
        </div>
      </section>

      {/* Disclaimer */}
      <section className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-5">
        <h3 className="text-sm font-semibold text-amber-400">
          Important Disclaimer
        </h3>
        <p className="mt-2 text-sm leading-6 text-zinc-400">
          Detection results are estimates, not proof. AI analysis may not
          always be accurate. Actual AI detection will be connected when
          the backend is developed.
        </p>
      </section>

    </div>
  );
}

export default Home;
