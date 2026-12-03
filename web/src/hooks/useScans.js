// web/src/hooks/useScans.js
// Custom hooks: scan data from the API through TanStack Query.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";

const FINAL_STATUSES = ["completed", "failed"];

// A page of the signed-in user's scans (history).
export function useScans(params = {}) {
  return useQuery({
    queryKey: ["scans", params],
    queryFn: () => api.listScans(params),
  });
}

// One scan. With poll: true it asks again every 2 seconds
// until the status is completed or failed, then stops.
export function useScan(id, { poll = false } = {}) {
  return useQuery({
    queryKey: ["scan", id],
    queryFn: () => api.getScan(id),
    enabled: Boolean(id),
    refetchInterval: (query) => {
      if (!poll) return false;
      const status = query.state.data?.status;
      return FINAL_STATUSES.includes(status) ? false : 2000;
    },
  });
}

// Upload a file. The history list is now out of date, so mark it stale.
export function useUploadScan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file) => api.uploadScan(file),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["scans"] }),
  });
}

// Delete a scan, then refresh the history list.
export function useDeleteScan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => api.deleteScan(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["scans"] }),
  });
}