import { useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../../user/shared/lib/api.js";
import { useAuth } from "../../app/providers/useAuth";

function AdminLoginPage() {
  const navigate = useNavigate();
  const { login, logout } = useAuth();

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

    if (error) {
      setError("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    if (!form.email.trim() || !form.motsDePasse) {
      setError(
        "Veuillez renseigner votre email et votre mot de passe."
      );
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/login", {
        email: form.email.trim(),
        password: form.motsDePasse,
      });

      const user = response.data?.user;

      // Compte non administrateur : on referme la session ouverte par le cookie
      if (user?.role?.nom !== "admin") {
        await logout();

        setError(
          "Ce compte ne possède pas les droits administrateur."
        );
        return;
      }

      login(user);

      navigate("/admin", {
        replace: true,
      });
    } catch (err) {
      console.error("Erreur connexion admin :", err);

      const status = err?.response?.status;

      if (status === 403) {
        setError(
          "Ce compte ne possède pas les droits administrateur."
        );
      } else if (status === 401) {
        setError(
          "Email ou mot de passe incorrect."
        );
      } else {
        setError(
          err?.response?.data?.error ||
            err?.response?.data?.message ||
            "Une erreur est survenue lors de la connexion."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-md">

        {/* En-tête */}
        <div className="mb-6 text-center">

          <p className="font-display text-2xl font-bold text-text">
            Swapply
          </p>

          <div className="mt-3 inline-flex rounded-lg border-2 border-text bg-jaune px-3 py-1.5">
            <span className="text-xs font-bold">
              ADMINISTRATION
            </span>
          </div>

        </div>

        {/* Carte de connexion */}
        <div className="rounded-2xl border-2 border-text bg-white p-6 shadow-[6px_6px_0_rgba(14,11,31,0.8)] sm:p-8">

          <div className="mb-6">

            <h1 className="font-display text-2xl font-bold text-text">
              Connexion administrateur
            </h1>

            <p className="mt-2 text-sm leading-6 text-muted">
              Connectez-vous pour accéder à l'espace d'administration.
            </p>

          </div>

          {/* Erreur */}
          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border-2 border-text bg-rose-100 px-4 py-3 text-sm font-semibold text-text"
            >
              {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
            noValidate
          >

            {/* Email */}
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
                placeholder="admin@swapply.fr"
                disabled={loading}
                required
                className="w-full rounded-xl border-2 border-text bg-white px-4 py-3 text-sm font-medium text-text outline-none transition placeholder:text-muted focus:bg-background disabled:cursor-not-allowed disabled:opacity-60"
              />

            </div>

            {/* Mot de passe */}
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
                required
                className="w-full rounded-xl border-2 border-text bg-white px-4 py-3 text-sm font-medium text-text outline-none transition placeholder:text-muted focus:bg-background disabled:cursor-not-allowed disabled:opacity-60"
              />

            </div>

            {/* Connexion */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl border-2 border-text bg-jaune px-4 py-3 text-sm font-bold text-text shadow-[3px_3px_0_rgba(14,11,31,0.8)] transition active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Connexion..."
                : "Se connecter"}
            </button>

          </form>

          {/* Retour */}
          <button
            type="button"
            onClick={() => navigate("/")}
            className="mt-5 w-full text-center text-sm font-semibold text-muted transition hover:text-text"
          >
            Retour à Swapply
          </button>

        </div>

      </div>
    </main>
  );
}

export default AdminLoginPage;