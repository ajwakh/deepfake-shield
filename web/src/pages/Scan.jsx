
import { useState } from "react";

function Scan() {
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");

  function handleFileChange(event) {
    const selectedFile = event.target.files[0];

    setError("");
    setFile(null);

    if (!selectedFile) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "video/mp4",
      "video/webm",
      "video/quicktime"
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setError("Please select a JPG, PNG, WebP, MP4, WebM or MOV file.");
      event.target.value = "";
      return;
    }

    const isVideo = selectedFile.type.startsWith("video/");
    const maxSize = isVideo ? 50 * 1024 * 1024 : 10 * 1024 * 1024;

    if (selectedFile.size > maxSize) {
      setError(
        isVideo
          ? "Video size must not exceed 50MB."
          : "Image size must not exceed 10MB."
      );
      event.target.value = "";
      return;
    }

    setFile(selectedFile);
  }

  return (
    <div className="max-w-3xl mx-auto">

      <h1 className="text-3xl font-bold text-shield-dark mb-3">
        DeepFake Detection
      </h1>

      <p className="text-gray-600 mb-8">
        Upload an image or short video to analyze its authenticity.
      </p>

      <div className="bg-white p-8 rounded-xl shadow">

        <label
          htmlFor="media-upload"
          className="block border-2 border-dashed border-blue-400 rounded-xl p-10 text-center cursor-pointer hover:bg-blue-50"
        >
          <div className="text-5xl mb-4">📁</div>

          <h2 className="text-xl font-semibold text-shield-dark mb-2">
            Upload Your Image or Video
          </h2>

          <p className="text-gray-500 text-sm">
            Supported: JPG, PNG, WebP, MP4, WebM and MOV
          </p>

          <p className="text-gray-500 text-sm mt-2">
            Images: Maximum 10MB | Videos: Maximum 50MB
          </p>

          <input
            id="media-upload"
            type="file"
            accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        {error && (
          <p className="text-red-600 mt-4">{error}</p>
        )}

        {file && (
          <div className="mt-6 bg-blue-50 p-4 rounded-lg">
            <p className="font-semibold text-shield-dark">
              Selected File:
            </p>

            <p className="text-gray-600 break-all mt-1">
              {file.name}
            </p>

            <p className="text-sm text-gray-500 mt-1">
              {(file.size / (1024 * 1024)).toFixed(2)} MB
            </p>
          </div>
        )}

        <button
          type="button"
          disabled={!file}
          className="w-full mt-6 bg-shield-blue text-white py-3 rounded-lg font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed hover:bg-blue-700"
          onClick={() => alert("Upload interface is ready. Backend connection will be added later.")}
        >
          Analyze Media
        </button>

      </div>

      <p className="text-center text-gray-500 text-sm mt-6">
        This result is an estimate, not proof.
      </p>

    </div>
  );
}

export default Scan;
