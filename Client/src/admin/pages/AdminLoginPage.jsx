import { useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../../shared/lib/api.js";
import { setToken } from "../../shared/lib/storage.js";

function AdminLoginPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    motsDePasse: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    if (!form.email.trim() || !form.motsDePasse) {
      setError("Veuillez renseigner votre email et votre mot de passe.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/login", {
        email: form.email.trim(),
        motsDePasse: form.motsDePasse,
      });

      const token =
        response.data?.token ||
        response.data?.accessToken ||
        response.data?.data?.token;

      if (!token) {
        throw new Error("Token de connexion introuvable.");
      }

      setToken(token);

      navigate("/admin", { replace: true });
    } catch (err) {
      console.error("Erreur connexion admin :", err);

      const status = err?.response?.status;

      if (status === 401 || status === 403) {
        setError("Email ou mot de passe incorrect.");
      } else {
        setError(
          err?.response?.data?.message ||
            "Une erreur est survenue lors de la connexion.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <p className="font-display text-2xl font-bold text-text">
            StudentSwap
          </p>

          <div className="mt-3 inline-flex rounded-lg border-2 border-text bg-jaune px-3 py-1.5">
            <span className="text-xs font-bold">ADMINISTRATION</span>
          </div>
        </div>

        <div className="rounded-2xl border-2 border-text bg-white p-6 shadow-[6px_6px_0_rgba(14,11,31,0.8)] sm:p-8">
          <div className="mb-6">
            <h1 className="font-display text-2xl font-bold text-text">
              Connexion administrateur
            </h1>

            <p className="mt-2 text-sm leading-6 text-muted">
              Connectez-vous pour accéder à l'espace d'administration.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border-2 border-text bg-rose-100 px-4 py-3 text-sm font-semibold text-text"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-2 block text-sm font-bold text-text"
              >
                Email
              </label>

              <input
                id="admin-email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                placeholder="admin@studentswap.fr"
                disabled={loading}
                className="w-full rounded-xl border-2 border-text bg-white px-4 py-3 text-sm font-medium text-text outline-none transition placeholder:text-muted focus:bg-background disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-2 block text-sm font-bold text-text"
              >
                Mot de passe
              </label>

              <input
                id="admin-password"
                name="motsDePasse"
                type="password"
                value={form.motsDePasse}
                onChange={handleChange}
                autoComplete="current-password"
                placeholder="••••••••"
                disabled={loading}
                className="w-full rounded-xl border-2 border-text bg-white px-4 py-3 text-sm font-medium text-text outline-none transition placeholder:text-muted focus:bg-background disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl border-2 border-text bg-jaune px-4 py-3 text-sm font-bold text-text shadow-[3px_3px_0_rgba(14,11,31,0.8)] transition active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Connexion..." : "Se connecter"}
            </button>
          </form>

          <button
            type="button"
            onClick={() => navigate("/")}
            className="mt-5 w-full text-center text-sm font-semibold text-muted transition hover:text-text"
          >
            Retour à StudentSwap
          </button>
        </div>
      </div>
    </main>
  );
}

export default AdminLoginPage;