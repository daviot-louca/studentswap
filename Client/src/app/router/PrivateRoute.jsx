import { Outlet, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../providers/useAuth";
import LoginPromptModal from "../../user/shared/auth/components/LoginPromptModal";

/*
 * Pages réservées aux utilisateurs connectés (messages, profil,
 * publier…). Un visiteur non connecté voit la fenêtre de connexion
 * par-dessus l'application au lieu de la page.
 */
function PrivateRoute() {
  const { isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Attend la vérification du token par /auth/me
  if (loading) {
    return null;
  }

  if (!isAuthenticated) {
    return (
      <LoginPromptModal
        open
        message="Crée un compte gratuit ou connecte-toi pour accéder à cette page."
        onClose={() =>
          // Retour à la page précédente, ou au swipe si on arrive directement ici
          location.key !== "default"
            ? navigate(-1)
            : navigate("/home", { replace: true })
        }
      />
    );
  }

  return <Outlet />;
}

export default PrivateRoute;
