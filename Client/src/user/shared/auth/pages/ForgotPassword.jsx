import { useState } from "react";
import { Link } from "react-router-dom";
import { forgotPassword } from "../api/auth.api";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!email.trim()) {
      setError("Veuillez renseigner votre adresse email.");
      return;
    }

    try {
      setLoading(true);

      const data = await forgotPassword(email.trim());

      setMessage(
        data?.message ||
          "Si un compte existe avec cette adresse, un email vient d'être envoyé.",
      );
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
            Mot de passe oublié
          </h1>

          <p className="mt-2 text-small text-muted">
            Saisissez votre email, vous recevrez un lien pour choisir un nouveau mot de passe.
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
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="exemple@email.com"
              autoComplete="email"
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
            disabled={loading}
            className="w-full rounded-xl bg-rose px-4 py-3 font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading
              ? "Envoi..."
              : "Envoyer le lien"}
          </button>
        </form>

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

export default ForgotPassword;
