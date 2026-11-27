
import {
  Users,
  ScanSearch,
  ShieldCheck,
  AlertTriangle,
  Image,
  Video,
  AudioLines,
  Activity,
  Clock,
  FileSearch,
} from "lucide-react";

function Admin() {
  const statistics = [
    {
      title: "Total Users",
      value: "120",
      description: "Registered users",
      icon: Users,
      color: "text-blue-400",
      background: "bg-blue-500/10",
    },
    {
      title: "Total Scans",
      value: "350",
      description: "All detection scans",
      icon: ScanSearch,
      color: "text-purple-400",
      background: "bg-purple-500/10",
    },
    {
      title: "Real Results",
      value: "200",
      description: "Classified as real",
      icon: ShieldCheck,
      color: "text-green-400",
      background: "bg-green-500/10",
    },
    {
      title: "Likely Fake",
      value: "100",
      description: "Flagged as likely fake",
      icon: AlertTriangle,
      color: "text-red-400",
      background: "bg-red-500/10",
    },
  ];

  const detectionStats = [
    {
      title: "Image Detection",
      value: "180",
      percentage: "51%",
      icon: Image,
      color: "bg-blue-500",
      textColor: "text-blue-400",
    },
    {
      title: "Video Detection",
      value: "100",
      percentage: "29%",
      icon: Video,
      color: "bg-purple-500",
      textColor: "text-purple-400",
    },
    {
      title: "Audio Detection",
      value: "70",
      percentage: "20%",
      icon: AudioLines,
      color: "bg-orange-500",
      textColor: "text-orange-400",
    },
  ];

  const recentScans = [
    {
      id: 1,
      file: "photo_sample.jpg",
      type: "Image",
      result: "Real",
      date: "2026-11-22",
    },
    {
      id: 2,
      file: "video_sample.mp4",
      type: "Video",
      result: "Likely Fake",
      date: "2026-11-22",
    },
    {
      id: 3,
      file: "image_test.png",
      type: "Image",
      result: "Uncertain",
      date: "2026-11-23",
    },
    {
      id: 4,
      file: "voice_sample.mp3",
      type: "Audio",
      result: "Uncertain",
      date: "2026-11-23",
    },
  ];

  function getResultStyle(result) {
    if (result === "Real") {
      return "border-green-500/20 bg-green-500/10 text-green-400";
    }

    if (result === "Likely Fake") {
      return "border-red-500/20 bg-red-500/10 text-red-400";
    }

    return "border-yellow-500/20 bg-yellow-500/10 text-yellow-400";
  }

  function getTypeIcon(type) {
    if (type === "Image") return Image;
    if (type === "Video") return Video;
    return AudioLines;
  }

  function getTypeColor(type) {
    if (type === "Image") return "text-blue-400";
    if (type === "Video") return "text-purple-400";
    return "text-orange-400";
  }

  return (
    <div className="min-h-screen bg-[#09090B] text-white">

      {/* Page Heading */}
      <div className="mb-8">
        <div className="mb-3 flex items-center gap-2 text-blue-400">
          <Activity size={21} />
          <span className="text-sm font-semibold tracking-wider">
            SYSTEM OVERVIEW
          </span>
        </div>

        <h1 className="text-3xl font-bold text-white">
          Admin Dashboard
        </h1>

        <p className="mt-2 text-sm text-zinc-400">
          Monitor users, detection activity, and system statistics.
        </p>
      </div>

      {/* Main Statistics */}
      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-zinc-800 bg-[#18181B] p-5 transition hover:border-zinc-700"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-zinc-400">
                  {item.title}
                </p>

                <div className={`rounded-xl p-3 ${item.background}`}>
                  <Icon size={22} className={item.color} />
                </div>
              </div>

              <h2 className="mt-4 text-3xl font-bold text-white">
                {item.value}
              </h2>

              <p className="mt-1 text-xs text-zinc-500">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Detection Statistics */}
      <div className="mb-8 rounded-2xl border border-zinc-800 bg-[#18181B] p-6">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-white">
            Detection Overview
          </h2>

          <p className="mt-1 text-sm text-zinc-400">
            Breakdown of image, video, and audio scans.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {detectionStats.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-xl border border-zinc-800 bg-[#09090B] p-5"
              >
                <div className="flex items-center gap-3">
                  <Icon size={22} className={item.textColor} />

                  <h3 className="text-sm font-semibold text-zinc-300">
                    {item.title}
                  </h3>
                </div>

                <div className="mt-4 flex items-end justify-between">
                  <h2 className="text-3xl font-bold text-white">
                    {item.value}
                  </h2>

                  <span className={`text-sm font-semibold ${item.textColor}`}>
                    {item.percentage}
                  </span>
                </div>

                <div className="mt-4 h-2 overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{ width: item.percentage }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Scans */}
      <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-[#18181B]">
        <div className="flex items-center justify-between border-b border-zinc-800 p-6">
          <div>
            <h2 className="text-lg font-bold text-white">
              Recent Scans
            </h2>

            <p className="mt-1 text-sm text-zinc-400">
              Latest sample detection activity
            </p>
          </div>

          <div className="rounded-xl bg-blue-500/10 p-3">
            <Clock size={21} className="text-blue-400" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead className="bg-[#202024]">
              <tr className="text-xs uppercase tracking-wider text-zinc-400">
                <th className="px-5 py-4 font-semibold">File Name</th>
                <th className="px-5 py-4 font-semibold">Type</th>
                <th className="px-5 py-4 font-semibold">Result</th>
                <th className="px-5 py-4 font-semibold">Date</th>
              </tr>
            </thead>

            <tbody>
              {recentScans.map((scan) => {
                const TypeIcon = getTypeIcon(scan.type);

                return (
                  <tr
                    key={scan.id}
                    className="border-t border-zinc-800 transition hover:bg-zinc-800/40"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <FileSearch
                          size={18}
                          className="text-zinc-500"
                        />

                        <span className="text-sm font-medium text-white">
                          {scan.file}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className={`flex items-center gap-2 text-sm ${getTypeColor(scan.type)}`}>
                        <TypeIcon size={18} />
                        {scan.type}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-semibold ${getResultStyle(scan.result)}`}
                      >
                        {scan.result}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-zinc-400">
                      {scan.date}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Disclaimer */}
      <p className="mt-6 text-center text-xs text-zinc-500">
        All dashboard statistics and scan records are sample data for frontend
        development. Live system statistics will be connected to the backend.
      </p>
    </div>
  );
}

export default Admin;
