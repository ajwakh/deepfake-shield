// web/src/lib/uploadRules.js
// Limits and checks for files a user wants to upload.

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB
export const MAX_VIDEO_SECONDS = 30;

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];

// Use this as the accept= value on <input type="file">
export const ACCEPT = [...IMAGE_TYPES, ...VIDEO_TYPES].join(",");

// Reads a video's length in the browser without uploading it.
function readVideoDuration(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";

    video.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve(video.duration);
    };

    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read this video."));
    };

    video.src = url;
  });
}

// Returns an error message, or null if the file is acceptable.
export async function validateFile(file) {
  const isImage = IMAGE_TYPES.includes(file.type);
  const isVideo = VIDEO_TYPES.includes(file.type);

  if (!isImage && !isVideo) {
    return "Use a JPEG, PNG or WebP image, or an MP4, WebM or MOV video.";
  }

  if (isImage && file.size > MAX_IMAGE_BYTES) {
    return "Images can be at most 10 MB.";
  }

  if (isVideo) {
    if (file.size > MAX_VIDEO_BYTES) {
      return "Videos can be at most 50 MB.";
    }
    try {
      const duration = await readVideoDuration(file);
      if (duration > MAX_VIDEO_SECONDS) {
        return "Videos can be at most 30 seconds.";
      }
    } catch (err) {
      return err.message;
    }
  }

  return null;
}