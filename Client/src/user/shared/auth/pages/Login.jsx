import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { login as loginRequest, resendVerification } from "../api/auth.api";
import { useAuth } from "../../../../app/providers/useAuth";
import { LEGAL_LINKS } from "../../legal/legal.constants";

function Login() {
  const navigate = useNavigate();
  // Page d'origine si on arrive depuis la fenêtre "connecte-toi"
  const location = useLocation();
  const from = location.state?.from;
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  // Compte pas encore confirmé : propose de renvoyer l'email
  const [needsVerification, setNeedsVerification] = useState(false);
  const [resendMessage, setResendMessage] = useState("");

  const handleResendVerification = async () => {
    try {
      const data = await resendVerification(formData.email);
      setResendMessage(data?.message || "Email renvoyé.");
    } catch (requestError) {
      setResendMessage(
        requestError.response?.data?.error ||
          requestError.response?.data?.message ||
          "Impossible d'envoyer l'email pour le moment.",
      );
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (error) {
      setError("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.email || !formData.password) {
      setError(
        "Veuillez renseigner votre adresse email et votre mot de passe.",
      );
      return;
    }

    try {
      setLoading(true);

      const response = await loginRequest(formData);

      const user = response?.user ?? null;

      /*
       * Le jeton est dans le cookie HttpOnly posé par le serveur :
       * on garde seulement le profil dans le contexte d'authentification.
       */
      login(user);

      /*
       * Redirection administrateur
       */
      if (user?.role?.nom === "admin") {
        navigate("/admin");
        return;
      }

      /*
       * Première connexion utilisateur :
       * onboarding
       *
       * Connexions suivantes :
       * accueil
       */
      if (user?.nbrConnexion === 1) {
        navigate("/onboarding1");
      } else {
        navigate(from || "/home", { replace: true });
      }
    } catch (error) {
      console.error(
        "Erreur de connexion :",
        error,
      );

      setNeedsVerification(
        error.response?.data?.code === "EMAIL_NOT_VERIFIED",
      );
      setResendMessage("");

      setError(
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Une erreur est survenue lors de la connexion.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-dvh overflow-y-auto px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto flex min-h-[calc(100dvh-3rem)] w-full max-w-md flex-col justify-center sm:min-h-[calc(100dvh-4rem)]">
        <div className="mb-8 text-center">
          <h1 className="font-display text-3xl font-bold text-text sm:text-display">
            Connexion
          </h1>

          <p className="mt-2 text-small text-muted">
            Connectez-vous à votre compte Swapply.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-5"
          noValidate
        >
          <div className="flex flex-col gap-2">
            <label
              htmlFor="email"
              className="text-small font-medium text-text"
            >
              Adresse email
            </label>

            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="exemple@email.com"
              autoComplete="email"
              required
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-body text-text outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="password"
              className="text-small font-medium text-text"
            >
              Mot de passe
            </label>

            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Votre mot de passe"
              autoComplete="current-password"
              required
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-body text-text outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />

            <Link
              to="/forgot-password"
              className="self-end text-small font-semibold text-primary hover:text-primary-dark"
            >
              Mot de passe oublié ?
            </Link>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 px-4 py-3 text-small text-red-600"
            >
              {error}
            </p>
          )}

          {needsVerification && (
            <div className="flex flex-col gap-2 text-center">
              <button
                type="button"
                onClick={handleResendVerification}
                className="text-small font-semibold text-primary underline"
              >
                Renvoyer l'email de confirmation
              </button>

              {resendMessage && (
                <p role="status" className="text-small text-muted">
                  {resendMessage}
                </p>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-rose px-4 py-3 font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading
              ? "Connexion..."
              : "Se connecter"}
          </button>
        </form>

        <p className="mt-6 text-center text-small text-muted">
          Vous n&apos;avez pas encore de compte ?{" "}
          <Link
            to="/register"
            state={location.state}
            className="whitespace-nowrap font-semibold text-primary hover:text-primary-dark"
          >
            Créer un compte
          </Link>
        </p>

        <p className="mt-3 text-center text-small">
          <Link
            to="/home"
            className="font-semibold text-muted hover:text-text"
          >
            Voir les annonces sans compte
          </Link>
        </p>

        <nav className="mt-8 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-muted">
          {LEGAL_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="underline hover:text-text"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </main>
  );
}

export default Login;