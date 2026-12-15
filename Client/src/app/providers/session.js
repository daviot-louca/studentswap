/*
 * Le jeton de session est dans un cookie HttpOnly, illisible en
 * JavaScript. Le navigateur garde seulement le profil de l'utilisateur
 * (aucun secret) pour savoir qu'une session existe et afficher l'app
 * hors ligne.
 */
export const USER_KEY = "swapply_user";

// Anciennes clés qui contenaient le JWT : à effacer partout
export const LEGACY_TOKEN_KEY = "studentswap_token";
const LEGACY_AUTH_KEY = "studentswap_auth";

export const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || "null");
  } catch {
    return null;
  }
};

export const storeUser = (user) => {
  try {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    // Stockage indisponible (navigation privée) : la session reste en mémoire
  }
};

export const removeLegacyToken = () => {
  try {
    localStorage.removeItem(LEGACY_TOKEN_KEY);
    localStorage.removeItem(LEGACY_AUTH_KEY);
  } catch {
    // Rien à effacer
  }
};

export const clearStoredSession = () => {
  removeLegacyToken();

  try {
    localStorage.removeItem(USER_KEY);
  } catch {
    // Rien à effacer
  }
};
