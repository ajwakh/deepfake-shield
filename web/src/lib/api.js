// web/src/lib/api.js
// The ONLY file in the app that talks to the network.
// Components never call the network directly: they use this api object
// (through TanStack Query hooks).

const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

let authToken = null;
let unauthorizedHandler = null;

// The AuthProvider calls these two functions.
export function setAuthToken(token) {
  authToken = token;
}

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export class ApiError extends Error {
  constructor(status, message, detail) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }
}

// 401/403/404/409... carry a string; 422 carries a list of field errors.
function messageFromDetail(detail, fallback) {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    return detail.map((item) => item.msg).join(" ");
  }
  return fallback;
}

async function request(path, options = {}) {
  const { method = "GET", body, formData, responseType = "json" } = options;

  const headers = {};
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  let payload;
  if (formData) {
    payload = formData; // the browser sets the multipart header itself
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: payload,
  });

  if (!response.ok) {
    let detail = null;
    try {
      const data = await response.json();
      detail = data.detail;
    } catch {
      // The error response had no JSON body, so detail stays null.
    }

    // A 401 while signed in means the token is invalid or expired.
    if (response.status === 401 && authToken && unauthorizedHandler) {
      unauthorizedHandler();
    }

    throw new ApiError(
      response.status,
      messageFromDetail(detail, "Something went wrong. Please try again."),
      detail
    );
  }

  if (response.status === 204) return null;
  if (responseType === "blob") return response.blob();
  return response.json();
}

export const api = {
  // Accounts
  register: (data) => request("/api/auth/register", { method: "POST", body: data }),
  login: (data) => request("/api/auth/login", { method: "POST", body: data }),
  me: () => request("/api/auth/me"),

  // Scans
  uploadScan: (file) => {
    const formData = new FormData();
    formData.append("file", file);
    return request("/api/scans", { method: "POST", formData });
  },
  listScans: ({ page = 1, pageSize = 10, label } = {}) => {
    const params = new URLSearchParams({ page, page_size: pageSize });
    if (label) params.set("label", label);
    return request(`/api/scans?${params}`);
  },
  getScan: (id) => request(`/api/scans/${id}`),
  deleteScan: (id) => request(`/api/scans/${id}`, { method: "DELETE" }),
  downloadReport: (id) =>
    request(`/api/scans/${id}/report`, { responseType: "blob" }),

  // Admin
  adminStats: (days = 30) => request(`/api/admin/stats?days=${days}`),
  adminUsers: ({ query = "", page = 1 } = {}) => {
    const params = new URLSearchParams({ page });
    if (query) params.set("query", query);
    return request(`/api/admin/users?${params}`);
  },
  updateUser: (id, changes) =>
    request(`/api/admin/users/${id}`, { method: "PATCH", body: changes }),
  adminLogs: (page = 1) => request(`/api/admin/logs?page=${page}`),
  modelVersions: () => request("/api/admin/model-versions"),
  activateModel: (id) =>
    request(`/api/admin/model-versions/${id}/activate`, { method: "POST" }),
};