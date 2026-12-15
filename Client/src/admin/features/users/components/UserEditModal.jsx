import { useEffect, useState } from "react";

function UserEditModal({
  user,
  isOpen,
  onClose,
  onSave,
  loading = false,
}) {
  const [form, setForm] = useState({
    prenom: "",
    nom: "",
    pseudo: "",
    email: "",
    role: "user",
  });

  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;

    setForm({
      prenom: user.prenom || "",
      nom: user.nom || "",
      pseudo: user.pseudo || "",
      email: user.email || "",
      role: user.role?.nom || "user",
    });

    setError("");
  }, [user]);

  if (!isOpen || !user) {
    return null;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      await onSave(user.Id_users, form);
    } catch (err) {
      console.error("Erreur modification utilisateur :", err);

      setError(
        err?.response?.data?.message ||
          "Impossible de modifier cet utilisateur.",
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-text/50 p-4">
      <div className="max-h-[calc(100dvh-2rem)] w-full max-w-xl overflow-y-auto rounded-2xl border-2 border-text bg-white shadow-[6px_6px_0_rgba(14,11,31,0.8)]">
        <div className="flex items-center justify-between border-b-2 border-text px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-text bg-jaune font-bold">
              !
            </div>

            <div>
              <h2 className="text-xl font-bold text-text">
                Modifier l'utilisateur
              </h2>

              <p className="mt-1 text-sm text-muted">
                Modifiez les informations et le rôle du compte.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-text bg-white text-lg font-bold transition hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-5 px-6 py-6">
            {error && (
              <div
                role="alert"
                className="rounded-xl border-2 border-text bg-rose-100 px-4 py-3 text-sm font-semibold text-text"
              >
                {error}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="admin-user-prenom"
                  className="mb-2 block text-sm font-bold text-text"
                >
                  Prénom
                </label>

                <input
                  id="admin-user-prenom"
                  name="prenom"
                  type="text"
                  value={form.prenom}
                  onChange={handleChange}
                  disabled={loading}
                  className="w-full rounded-xl border-2 border-text bg-white px-4 py-3 text-sm text-text outline-none focus:ring-2 focus:ring-jaune disabled:opacity-50"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-user-nom"
                  className="mb-2 block text-sm font-bold text-text"
                >
                  Nom
                </label>

                <input
                  id="admin-user-nom"
                  name="nom"
                  type="text"
                  value={form.nom}
                  onChange={handleChange}
                  disabled={loading}
                  className="w-full rounded-xl border-2 border-text bg-white px-4 py-3 text-sm text-text outline-none focus:ring-2 focus:ring-jaune disabled:opacity-50"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-user-pseudo"
                className="mb-2 block text-sm font-bold text-text"
              >
                Pseudo
              </label>

              <input
                id="admin-user-pseudo"
                name="pseudo"
                type="text"
                value={form.pseudo}
                onChange={handleChange}
                disabled={loading}
                className="w-full rounded-xl border-2 border-text bg-white px-4 py-3 text-sm text-text outline-none focus:ring-2 focus:ring-jaune disabled:opacity-50"
              />
            </div>

            <div>
              <label
                htmlFor="admin-user-email"
                className="mb-2 block text-sm font-bold text-text"
              >
                Email
              </label>

              <input
                id="admin-user-email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                disabled={loading}
                className="w-full rounded-xl border-2 border-text bg-white px-4 py-3 text-sm text-text outline-none focus:ring-2 focus:ring-jaune disabled:opacity-50"
              />
            </div>

            <div>
              <label
                htmlFor="admin-user-role"
                className="mb-2 block text-sm font-bold text-text"
              >
                Rôle
              </label>

              <select
                id="admin-user-role"
                name="role"
                value={form.role}
                onChange={handleChange}
                disabled={loading}
                className="w-full rounded-xl border-2 border-text bg-white px-4 py-3 text-sm text-text outline-none focus:ring-2 focus:ring-jaune disabled:opacity-50"
              >
                <option value="user">Utilisateur</option>
                <option value="admin">Administrateur</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t-2 border-text px-6 py-5">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border-2 border-text bg-white px-5 py-3 text-sm font-bold shadow-[3px_3px_0_rgba(14,11,31,0.8)] transition hover:bg-background active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:cursor-not-allowed disabled:opacity-50"
            >
              Annuler
            </button>

            <button
              type="submit"
              disabled={loading}
              className="rounded-xl border-2 border-text bg-jaune px-5 py-3 text-sm font-bold shadow-[3px_3px_0_rgba(14,11,31,0.8)] transition hover:brightness-95 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Enregistrement..." : "Enregistrer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default UserEditModal;