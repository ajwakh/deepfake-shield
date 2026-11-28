// web/src/hooks/useScanFlow.js
// Custom hook: the scan flow as a state machine built with useReducer.
//
// States: idle -> selected -> uploading -> analysing -> done
//                                  \________\____________-> failed
import { useEffect, useReducer } from "react";

export const initialState = {
  status: "idle", // idle | selected | uploading | analysing | done | failed
  file: null,
  result: null,
  error: null,
};

// The reducer only allows valid moves. Anything else leaves the state as is.
export function scanReducer(state, action) {
  switch (action.type) {
    case "SELECT":
      return { status: "selected", file: action.file, result: null, error: null };

    case "CLEAR":
      return initialState;

    case "START":
      if (state.status !== "selected" && state.status !== "failed") return state;
      return { ...state, status: "uploading", result: null, error: null };

    case "UPLOAD_DONE":
      if (state.status !== "uploading") return state;
      return { ...state, status: "analysing" };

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

  // Mock upload: Week 4 replaces this with the real API call.
  useEffect(() => {
    if (state.status !== "uploading") return;
    const timer = setTimeout(() => dispatch({ type: "UPLOAD_DONE" }), 1500);
    return () => clearTimeout(timer); // cleanup
  }, [state.status]);

  // Mock analysis: Week 5 replaces this with the real model result.
  useEffect(() => {
    if (state.status !== "analysing") return;
    const timer = setTimeout(() => {
      // Tip: a file whose name contains "fail" lets you test the failed state.
      if (state.file && state.file.name.toLowerCase().includes("fail")) {
        dispatch({ type: "FAIL", error: "The analysis could not be completed." });
        return;
      }
      dispatch({
        type: "COMPLETE",
        result: {
          label: "uncertain",
          score: 0.5,
          explanation: "This is a sample result from the mock scan flow.",
        },
      });
    }, 2000);
    return () => clearTimeout(timer); // cleanup
  }, [state.status, state.file]);

  return {
    state,
    select: (file) => dispatch({ type: "SELECT", file }),
    clear: () => dispatch({ type: "CLEAR" }),
    start: () => dispatch({ type: "START" }),
  };
}