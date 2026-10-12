
import axios from "axios";

export const TOKEN_KEY = "va_token";

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:8000",
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export function getErrorMessage(error) {
  const detail = error?.response?.data?.detail;

  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail.map((d) => d.msg).join(" ; ");
  }

  if (error?.code === "ERR_NETWORK") {
    return "Impossible de joindre l'API. Le backend est-il lancé ?";
  }

  return "Une erreur est survenue";
}

export default client;
