import { Navigate } from "react-router-dom";

import { useAuth } from "../providers/useAuth";

/*
 * Pages publiques (connexion, inscription) :
 * si une session existe déjà, on redirige directement
 * dans l'app pour que l'utilisateur reste connecté
 * même après avoir fermé la page.
 */
function PublicOnlyRoute({ children }) {
  const { isAuthenticated, loading, user } = useAuth();

  // Attend la vérification du token par /auth/me
  if (loading) {
    return null;
  }

  if (isAuthenticated) {
    return (
      <Navigate
        to={user?.role?.nom === "admin" ? "/admin" : "/home"}
        replace
      />
    );
  }

  return children;
}

export default PublicOnlyRoute;
