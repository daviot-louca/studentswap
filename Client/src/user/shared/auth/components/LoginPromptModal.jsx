import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

/*
 * Fenêtre affichée à un visiteur non connecté qui tente une action
 * réservée (liker, favori, proposer, message, publier, profil…).
 * Après connexion ou inscription, il revient sur la page d'origine.
 */
function LoginPromptModal({
  open,
  onClose,
  message = "Crée un compte ou connecte-toi pour continuer.",
}) {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  const goTo = (path) => {
    navigate(path, {
      state: { from: location.pathname + location.search },
    });
  };

  return (
    <div
      className="
        fixed inset-0 z-[60]
        flex items-end justify-center
        bg-black/50
        sm:items-center sm:p-4
      "
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-prompt-title"
        className="
          w-full rounded-t-3xl bg-white px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-5 shadow-2xl
          sm:max-w-sm sm:rounded-3xl sm:p-6
        "
      >
        <div className="flex items-start justify-between gap-3">
          <h2
            id="login-prompt-title"
            className="text-lg font-bold text-text sm:text-xl"
          >
            Connecte-toi pour continuer
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="
              flex h-9 w-9 shrink-0 items-center justify-center
              rounded-full bg-gray-100 text-xl text-gray-600
              transition hover:bg-gray-200
            "
            aria-label="Fermer la fenêtre"
          >
            ×
          </button>
        </div>

        <p className="mt-2 text-sm text-muted">
          {message}
        </p>

        <div className="mt-5 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => goTo("/login")}
            className="w-full rounded-xl bg-bleu px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-dark"
          >
            Se connecter
          </button>

          <button
            type="button"
            onClick={() => goTo("/register")}
            className="w-full rounded-xl bg-background px-4 py-3.5 text-sm font-semibold text-text transition hover:bg-gray-100"
          >
            Créer un compte
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full px-4 py-2 text-sm font-semibold text-muted transition hover:text-text"
          >
            Plus tard
          </button>
        </div>
      </section>
    </div>
  );
}

export default LoginPromptModal;
