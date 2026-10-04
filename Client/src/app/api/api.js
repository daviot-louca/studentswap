import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL
    ? `${import.meta.env.VITE_API_URL}/api`
    : "http://192.168.1.34:3000/api",

  headers: {
    "Content-Type": "application/json",
  },
});

// Ajoute automatiquement le JWT à toutes les requêtes authentifiées
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("studentswap_token");

    if (token?.trim()) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token.trim()}`;
    }

    // Pour FormData, laisser Axios/navigateur définir
    // automatiquement le Content-Type avec le boundary.
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
      delete config.headers["content-type"];
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// Gestion globale des erreurs d'authentification
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("studentswap_token");
      localStorage.removeItem("studentswap_user");
      localStorage.removeItem("studentswap_auth");
    }

    return Promise.reject(error);
  },
);

export default api;