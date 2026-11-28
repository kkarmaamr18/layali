import axios from "axios";

// One axios instance for the whole app: base URL + the login token on every request
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api" });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token"); // saved by the login page (Person 1)
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
