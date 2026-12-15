import { useEffect, useMemo, useState } from "react";
import client from "../../user/shared/lib/api.js";
import { disconnectSocket } from "../../user/shared/lib/socket.js";
import { AuthContext } from "./AuthContext";
import {
  LEGACY_TOKEN_KEY,
  clearStoredSession,
  getStoredUser,
  removeLegacyToken,
  storeUser,
} from "./session.js";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);
  const [loading, setLoading] = useState(true);

  const isAuthenticated = Boolean(user);

  useEffect(() => {
    const initializeAuth = async () => {
      /*
       * Migration : un ancien JWT encore dans localStorage est envoyé
       * une dernière fois, le serveur le remplace par le cookie HttpOnly.
       */
      let legacyToken;

      try {
        legacyToken = localStorage.getItem(LEGACY_TOKEN_KEY);
      } catch {
        legacyToken = null;
      }

      try {
        // Le cookie est envoyé automatiquement ; le serveur le prolonge
        const { data } = await client.get(
          "/auth/me",
          legacyToken?.trim()
            ? { headers: { Authorization: `Bearer ${legacyToken.trim()}` } }
            : undefined,
        );

        const me = data.user ?? data;

        setUser(me);
        storeUser(me);
        removeLegacyToken();
      } catch (error) {
        // Déconnexion seulement si la session est vraiment refusée.
        // Une erreur réseau (hors ligne, serveur down) garde la session.
        const status = error.response?.status;

        if (status === 401 || status === 403) {
          clearStoredSession();
          setUser(null);
        }
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = (userData) => {
    removeLegacyToken();
    storeUser(userData);
    setUser(userData);
  };

  const logout = async () => {
    try {
      await client.post("/auth/logout");
    } catch {
      // Hors ligne : le cookie expirera, la session locale est effacée
    }

    disconnectSocket();
    clearStoredSession();
    setUser(null);
  };

  // Met à jour une partie du profil en mémoire (ex. hasLocation)
  const updateUser = (changes) => {
    setUser((current) => {
      if (!current) {
        return current;
      }

      const next = { ...current, ...changes };
      storeUser(next);

      return next;
    });
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated,
      login,
      logout,
      updateUser,
    }),
    [user, loading, isAuthenticated],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
