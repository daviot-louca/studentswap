import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { resetPassword } from "../api/auth.api";

function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";

  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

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

    if (formData.password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    try {
      setLoading(true);

      const data = await resetPassword(token, formData.password);

      setMessage(data?.message || "Mot de passe réinitialisé.");

      setTimeout(() => navigate("/login", { replace: true }), 2000);
    } catch (error) {
      setError(
        error.response?.data?.error ||
          error.response?.data?.message ||
          "Une erreur est survenue. Réessayez plus tard.",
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
            Nouveau mot de passe
          </h1>

          <p className="mt-2 text-small text-muted">
            Choisissez un nouveau mot de passe pour votre compte.
          </p>
        </div>

        {!token ? (
          <p
            role="alert"
            className="rounded-xl bg-red-50 px-4 py-3 text-small text-red-600"
          >
            Lien invalide. Refaites une demande de mot de passe oublié.
          </p>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-5"
            noValidate
          >
            <div className="flex flex-col gap-2">
              <label
                htmlFor="password"
                className="text-small font-medium text-text"
              >
                Nouveau mot de passe
              </label>

              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="8 caractères minimum"
                autoComplete="new-password"
                required
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-body text-text outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="confirmPassword"
                className="text-small font-medium text-text"
              >
                Confirmer le mot de passe
              </label>

              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Retapez le mot de passe"
                autoComplete="new-password"
                required
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-body text-text outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-xl bg-red-50 px-4 py-3 text-small text-red-600"
              >
                {error}
              </p>
            )}

            {message && (
              <p
                role="status"
                className="rounded-xl bg-green-50 px-4 py-3 text-small text-green-700"
              >
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || Boolean(message)}
              className="w-full rounded-xl bg-rose px-4 py-3 font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading
                ? "Enregistrement..."
                : "Valider"}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-small text-muted">
          <Link
            to="/login"
            className="font-semibold text-primary hover:text-primary-dark"
          >
            Retour à la connexion
          </Link>
        </p>
      </div>
    </main>
  );
}

export default ResetPassword;
