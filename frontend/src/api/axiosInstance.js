import axios from "axios";

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
});

axiosInstance.interceptors.request.use((config) => {
  const authData = localStorage.getItem("dealhub_auth");

  if (authData) {
    const parsed = JSON.parse(authData);
    if (parsed?.token) {
      config.headers.Authorization = `Bearer ${parsed.token}`;
    }
  }

  return config;
});

export default axiosInstance;
