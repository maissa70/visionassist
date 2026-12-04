
import axios from "axios";

export const TOKEN_KEY = "va_token";

const client = axios.create({
  baseURL: import.meta.env?.VITE_API_URL ?? "http://localhost:8000",
  timeout: 15000,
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

  if (["ECONNABORTED", "ETIMEDOUT"].includes(error?.code)) {
    return "Le serveur met trop de temps à répondre. Vérifiez que le backend et la base de données sont démarrés, puis réessayez.";
  }

  if (error?.code === "ERR_NETWORK") {
    return "Impossible de joindre l'API. Le backend est-il lancé ?";
  }

  return "Une erreur est survenue";
}

export default client;
