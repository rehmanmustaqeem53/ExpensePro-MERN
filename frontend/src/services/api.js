
import axios from "axios";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:4000/api";

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Store the CSRF token in memory
let csrfToken = null;

// Automatically attach CSRF token to unsafe requests
api.interceptors.request.use(async (config) => {
  const method = config.method?.toLowerCase();

  const unsafeMethods = ["post", "put", "patch", "delete"];

  if (unsafeMethods.includes(method)) {
    if (!csrfToken) {
      const response = await axios.get(
        `${API_URL}/auth/csrf-token`,
        {
          withCredentials: true,
        }
      );

      csrfToken = response.data.csrfToken;
    }

    config.headers["X-CSRF-Token"] = csrfToken;
  }

  return config;
});

export default api;
