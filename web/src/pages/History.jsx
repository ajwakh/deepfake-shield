
import { useState } from "react";
import {
  Search,
  History as HistoryIcon,
  Image,
  Video,
  AudioLines,
  Eye,
  FileSearch,
  Filter,
} from "lucide-react";

function History() {
  // Temporary sample data. Real history will come from the backend later.
  const scans = [
    {
      id: 1,
      fileName: "image_sample.jpg",
      type: "Image",
      result: "Real",
      date: "2026-11-20",
    },
    {
      id: 2,
      fileName: "video_sample.mp4",
      type: "Video",
      result: "Likely Fake",
      date: "2026-11-21",
    },
    {
      id: 3,
      fileName: "photo_sample.png",
      type: "Image",
      result: "Uncertain",
      date: "2026-11-22",
    },
    {
      id: 4,
      fileName: "voice_sample.mp3",
      type: "Audio",
      result: "Uncertain",
      date: "2026-11-23",
    },
  ];

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const filteredScans = scans.filter((scan) => {
    const matchesSearch = scan.fileName
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter = filter === "All" || scan.type === filter;

    return matchesSearch && matchesFilter;
  });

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

  function getTypeStyle(type) {
    if (type === "Image") return "text-blue-400 bg-blue-500/10";
    if (type === "Video") return "text-purple-400 bg-purple-500/10";
    return "text-orange-400 bg-orange-500/10";
  }

  const imageCount = scans.filter((scan) => scan.type === "Image").length;
  const videoCount = scans.filter((scan) => scan.type === "Video").length;
  const audioCount = scans.filter((scan) => scan.type === "Audio").length;

  return (
    <div className="min-h-screen bg-[#09090B] text-white">
      {/* Page Heading */}
      <div className="mb-8">
        <div className="mb-3 flex items-center gap-2 text-blue-400">
          <HistoryIcon size={22} />
          <span className="text-sm font-semibold tracking-wider">
            SCAN RECORDS
          </span>
        </div>

        <h1 className="text-3xl font-bold text-white">Scan History</h1>

        <p className="mt-2 text-zinc-400">
          View your previous image, video, and audio analysis records.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Total Scans */}
        <div className="rounded-xl border border-zinc-800 bg-[#18181B] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-zinc-400">Total Scans</p>
            <FileSearch size={21} className="text-blue-400" />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-white">
            {scans.length}
          </h2>
          <p className="mt-1 text-xs text-zinc-500">Sample records</p>
        </div>

        {/* Image Scans */}
        <div className="rounded-xl border border-zinc-800 bg-[#18181B] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-zinc-400">Image Scans</p>
            <Image size={21} className="text-blue-400" />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-white">
            {imageCount}
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            Image analysis records
          </p>
        </div>

        {/* Video Scans */}
        <div className="rounded-xl border border-zinc-800 bg-[#18181B] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-zinc-400">Video Scans</p>
            <Video size={21} className="text-purple-400" />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-white">
            {videoCount}
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            Video analysis records
          </p>
        </div>

        {/* Audio Scans */}
        <div className="rounded-xl border border-zinc-800 bg-[#18181B] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-zinc-400">Audio Scans</p>
            <AudioLines size={21} className="text-orange-400" />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-white">
            {audioCount}
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            Audio analysis records
          </p>
        </div>
      </div>

      {/* History Table */}
      <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-[#18181B]">
        {/* Search and Filters */}
        <div className="flex flex-col gap-4 border-b border-zinc-800 p-5 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">
              Previous Scans
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Your recent analysis activity
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            {/* Search */}
            <div className="flex items-center gap-2 rounded-xl border border-zinc-700 bg-[#09090B] px-3 py-2.5">
              <Search size={18} className="text-zinc-500" />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search files..."
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-zinc-500 sm:w-40"
                aria-label="Search scan history"
              />
            </div>

            {/* Filter */}
            <div className="flex items-center gap-2 rounded-xl border border-zinc-700 bg-[#09090B] px-3 py-2.5">
              <Filter size={17} className="text-zinc-500" />
              <select
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                aria-label="Filter scans by type"
                className="bg-transparent text-sm text-white outline-none"
              >
                <option value="All" className="bg-zinc-900">
                  All Types
                </option>
                <option value="Image" className="bg-zinc-900">
                  Image
                </option>
                <option value="Video" className="bg-zinc-900">
                  Video
                </option>
                <option value="Audio" className="bg-zinc-900">
                  Audio
                </option>
              </select>
            </div>
          </div>
        </div>

        {/* Scan Records Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead className="bg-[#202024]">
              <tr className="text-xs uppercase tracking-wider text-zinc-400">
                <th className="px-5 py-4 font-semibold">File Name</th>
                <th className="px-5 py-4 font-semibold">Type</th>
                <th className="px-5 py-4 font-semibold">Result</th>
                <th className="px-5 py-4 font-semibold">Date</th>
                <th className="px-5 py-4 font-semibold">Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredScans.map((scan) => {
                const TypeIcon = getTypeIcon(scan.type);

                return (
                  <tr
                    key={scan.id}
                    className="border-t border-zinc-800 transition hover:bg-zinc-800/40"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <FileSearch
                          size={19}
                          className="shrink-0 text-zinc-500"
                        />
                        <span className="text-sm font-medium text-white">
                          {scan.fileName}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-lg p-2 ${getTypeStyle(scan.type)}`}
                        >
                          <TypeIcon size={17} />
                        </span>
                        <span className="text-sm text-zinc-300">
                          {scan.type}
                        </span>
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

                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() =>
                          alert(
                            `Viewing sample scan ${scan.id}. Detailed results will be added later.`
                          )
                        }
                        className="inline-flex items-center gap-2 text-sm font-semibold text-blue-400 transition hover:text-blue-300"
                      >
                        <Eye size={17} />
                        View
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filteredScans.length === 0 && (
                <tr>
                  <td
                    colSpan="5"
                    className="px-5 py-12 text-center text-sm text-zinc-500"
                  >
                    No scan records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="border-t border-zinc-800 px-5 py-4">
          <p className="text-xs text-zinc-500">
            Showing {filteredScans.length} of {scans.length} sample records
          </p>
        </div>
      </div>

      {/* Disclaimer */}
      <p className="mt-6 text-center text-xs text-zinc-500">
        These are sample records. Real scan history will be connected to the
        backend later. Detection results are estimates, not proof.
      </p>
    </div>
  );
}

export default History;
