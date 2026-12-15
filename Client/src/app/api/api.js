import axios from "axios";
import { clearStoredSession, getStoredUser } from "../providers/session.js";

/*
 * Même origine que le front : le cookie de session HttpOnly
 * (SameSite=Lax) est envoyé automatiquement.
 * En dev, Vite relaie /api vers VITE_API_URL (vite.config.js).
 */
const api = axios.create({
  baseURL: import.meta.env.DEV
    ? "/api"
    : import.meta.env.VITE_API_URL
      ? `${import.meta.env.VITE_API_URL}/api`
      : "https://swapply.loucadaviot.fr/api",

  withCredentials: true,

  headers: {
    "Content-Type": "application/json",
    // Exigé par le backend pour les requêtes qui modifient (anti-CSRF)
    "X-Requested-With": "Swapply",
  },
});

api.interceptors.request.use(
  (config) => {
    // Pour FormData, laisser Axios/navigateur définir automatiquement
    // le Content-Type avec le boundary.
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
    /*
     * Session refusée (expirée, compte supprimé...) : on vide la session
     * et on renvoie vers la connexion. Les routes /auth/ (login,
     * mot de passe oublié) renvoient aussi 401 pour un mauvais mot
     * de passe : elles sont exclues.
     */
    const isAuthRoute = error.config?.url?.startsWith("/auth/");

    if (
      error.response?.status === 401 &&
      !isAuthRoute &&
      getStoredUser() &&
      !window.location.pathname.startsWith("/admin")
    ) {
      clearStoredSession();
      window.location.replace("/");
    }

    console.error(
      "[API] Erreur HTTP :",
      error.response?.status,
      error.config?.method?.toUpperCase(),
      error.config?.url,
      error.response?.data,
    );

    return Promise.reject(error);
  },
);

export default api;