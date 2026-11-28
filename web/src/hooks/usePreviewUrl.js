// web/src/hooks/usePreviewUrl.js
// Custom hook: makes a temporary preview URL for a file and
// releases it when the file changes or the component unmounts.
import { useEffect, useState } from "react";

export default function usePreviewUrl(file) {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    // Syncing with an external resource (the browser's object URL).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUrl(objectUrl);

    // Cleanup: free the memory and clear the preview.
    return () => {
      URL.revokeObjectURL(objectUrl);
      setUrl(null);
    };
  }, [file]);

  return url;
}