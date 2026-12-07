// web/src/hooks/useAdmin.js
// Custom hooks: admin data from the API through TanStack Query.
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";

export function useAdminStats(days = 30) {
  return useQuery({
    queryKey: ["admin", "stats", days],
    queryFn: () => api.adminStats(days),
  });
}

export function useAdminUsers({ query = "", page = 1 } = {}) {
  return useQuery({
    queryKey: ["admin", "users", { query, page }],
    queryFn: () => api.adminUsers({ query, page }),
    placeholderData: keepPreviousData, // keep the old page on screen while the next one loads
  });
}

// Disable or enable an account, or change its role.
export function useUpdateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, changes }) => api.updateUser(id, changes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "logs"] });
    },
  });
}

export function useAdminLogs(page = 1) {
  return useQuery({
    queryKey: ["admin", "logs", page],
    queryFn: () => api.adminLogs(page),
    placeholderData: keepPreviousData,
  });
}

export function useModelVersions() {
  return useQuery({
    queryKey: ["admin", "models"],
    queryFn: () => api.modelVersions(),
  });
}

// Make one model version the active one.
export function useActivateModel() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => api.activateModel(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "models"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "logs"] });
    },
  });
}
