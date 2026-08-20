const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

async function request(endpoint, options = {}) {
  const token = localStorage.getItem("mailmind_token");
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (response.status === 401) {
    localStorage.removeItem("mailmind_token");
    localStorage.removeItem("mailmind_user");
    window.location.href = "/";
    throw new Error("Session expired. Please log in again.");
  }

  if (!response.ok) {
    throw new Error(data.detail || "Request failed");
  }

  return data;
}

export const api = {
  login: (email, password) =>
    request("/api/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  register: (name, email, password) =>
    request("/api/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),

  me: () => request("/api/me"),

  generateEmail: (data) =>
    request("/api/generate-email", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getHistory: () => request("/api/history"),

  deleteHistory: (id) =>
    request(`/api/history/${id}`, { method: "DELETE" }),

  clearHistory: () =>
    request("/api/history", { method: "DELETE" }),
};