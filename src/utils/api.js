import axios from "axios";

// Core Backend URL - Adjust based on production vs local
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor for Authorization
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response Interceptor for Unauthorized access
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

// Auth Services
export const authService = {
  login: (credentials) => api.post("/auth/login", credentials),
  checkSetup: () => api.get("/auth/check-setup"),
  setupAdmin: (data) => api.post("/auth/setup", data),
  getMe: () => api.get("/auth/me"),
  getUsers: () => api.get("/auth/admin/users"),
  addMember: (data) => api.post("/auth/admin/add-member", data),
  deleteMember: (id) => api.delete(`/auth/admin/delete-member/${id}`),
  promoteMember: (userId) =>
    api.post("/auth/admin/promote", { user_id: userId }),
  demoteAdmin: (userId) => api.post("/auth/admin/demote", { user_id: userId }),
};

// Transcription Services
export const transcribeService = {
  transcribe: (formData) =>
    api.post("/transcribe", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  getStatus: (jobId) => api.get(`/status/${jobId}`),
  getRecords: () => api.get("/records"),
  getRecordDetail: (jobId) => api.get(`/records/${jobId}`),
  deleteRecord: (jobId) => api.delete(`/records/${jobId}`),
  syncDrive: () => api.post("/sync-drive"),
  getActiveJobs: () => api.get("/active-jobs"),
  getCounselors: () => api.get("/counselors"),
};

// Audit Services
export const auditService = {
  getClaims: () => api.get("/audit/claims"),
  claimAudit: (data) => api.post("/audit/claim", data),
  releaseAudit: (data) => api.post("/audit/release", data),
  submitAudit: (data) => api.post("/audit/submit", data),
  getHistory: () => api.get("/audit/history"),
};

export default api;
