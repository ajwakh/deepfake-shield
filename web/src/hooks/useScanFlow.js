// web/src/hooks/useScanFlow.js
// Custom hook: the scan flow as a state machine built with useReducer.
//
// States: idle -> selected -> uploading -> analysing -> done
//                                  \________\____________-> failed
import { useEffect, useReducer } from "react";
import { useScan, useUploadScan } from "./useScans";

export const initialState = {
  status: "idle", // idle | selected | uploading | analysing | done | failed
  file: null,
  scanId: null,
  result: null,
  error: null,
};

// The reducer only allows valid moves. Anything else leaves the state as is.
export function scanReducer(state, action) {
  switch (action.type) {
    case "SELECT":
      return { ...initialState, status: "selected", file: action.file };

    case "CLEAR":
      return initialState;

    case "START":
      if (state.status !== "selected" && state.status !== "failed") return state;
      return { ...state, status: "uploading", scanId: null, result: null, error: null };

    case "UPLOAD_DONE":
      if (state.status !== "uploading") return state;
      return { ...state, status: "analysing", scanId: action.scanId };

    case "COMPLETE":
      if (state.status !== "analysing") return state;
      return { ...state, status: "done", result: action.result };

    case "FAIL":
      if (state.status !== "uploading" && state.status !== "analysing") return state;
      return { ...state, status: "failed", error: action.error };

    default:
      return state;
  }
}

export default function useScanFlow() {
  const [state, dispatch] = useReducer(scanReducer, initialState);
  const upload = useUploadScan();

  // While analysing, ask the API for the scan every 2 seconds.
  const scan = useScan(state.scanId, { poll: state.status === "analysing" });

  // Move the state machine when the polled scan reaches a final status.
  useEffect(() => {
    if (state.status !== "analysing") return;

    /* eslint-disable react-hooks/set-state-in-effect */
    if (scan.isError) {
      dispatch({ type: "FAIL", error: scan.error.message });
    } else if (scan.data?.status === "completed") {
      dispatch({ type: "COMPLETE", result: scan.data });
    } else if (scan.data?.status === "failed") {
      dispatch({ type: "FAIL", error: scan.data.error ?? "The scan failed." });
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [state.status, scan.data, scan.isError, scan.error]);

  function start() {
    if (!state.file) return;
    dispatch({ type: "START" });
    upload.mutate(state.file, {
      onSuccess: (created) => dispatch({ type: "UPLOAD_DONE", scanId: created.id }),
      onError: (error) => dispatch({ type: "FAIL", error: error.message }),
    });
  }

  return {
    state,
    select: (file) => dispatch({ type: "SELECT", file }),
    clear: () => dispatch({ type: "CLEAR" }),
    start,
  };
}