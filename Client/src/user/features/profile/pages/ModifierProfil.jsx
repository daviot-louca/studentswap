import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getMyProfile,
  getVilles,
  updateMyProfile,
} from "../api/profile.api";

function ModifierProfil() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    prenom: "",
    nom: "",
    pseudo: "",
    email: "",
    Id_villes: "",
  });

  const [villes, setVilles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const [user, villesData] = await Promise.all([
          getMyProfile(),
          getVilles(),
        ]);

        setForm({
          prenom: user?.prenom || "",
          nom: user?.nom || "",
          pseudo: user?.pseudo || "",
          email: user?.email || "",
          Id_villes:
            user?.Id_villes ||
            user?.ville?.Id_villes ||
            "",
        });

        setVilles(
          Array.isArray(villesData)
            ? villesData
            : villesData?.rows ||
              villesData?.data ||
              villesData?.villes ||
              [],
        );
      } catch (err) {
        console.error("Erreur chargement profil :", err);
        console.error("Statut :", err.response?.status);
        console.error(
          "Réponse backend complète :",
          JSON.stringify(err.response?.data, null, 2),
        );
        
        console.error(
          "Détails validation :",
          JSON.stringify(err.response?.data?.details, null, 2),
        );

        setError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            "Impossible de charger votre profil.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) return;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await updateMyProfile({
        prenom: form.prenom.trim(),
        nom: form.nom.trim(),
        pseudo: form.pseudo.trim(),
        email: form.email.trim(),
        Id_villes: form.Id_villes || undefined,
      });

      setSuccess("Profil modifié avec succès.");

      setTimeout(() => {
        navigate("/profile", {
          replace: true,
        });
      }, 700);
    } catch (err) {
      console.error(
        "Erreur modification profil :",
        err,
      );
      console.error(
        "Statut :",
        err.response?.status,
      );
      console.error(
        "Réponse backend :",
        err.response?.data,
      );

      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Impossible de modifier votre profil.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <section className="flex h-full items-center justify-center">
        <p className="text-sm font-medium text-muted">
          Chargement du profil...
        </p>
      </section>
    );
  }

  return (
    <section className="h-full overflow-y-auto pb-6">
      <div className="rounded-4xl bg-background p-5 shadow-[5px_5px_0_rgba(14,11,31,0.85)]">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-xl font-bold"
          >
            ←
          </button>

          <h1 className="font-display text-lg font-bold text-white">
            Modifier mon profil
          </h1>

          <div className="w-10" />
        </div>

        <div className="mt-6 flex justify-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-text bg-rose text-3xl font-bold shadow-[4px_4px_0_rgba(14,11,31,0.9)]">
            {form.prenom?.charAt(0)?.toUpperCase() || "U"}
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-5 space-y-4"
      >
        {[
          ["prenom", "Prénom"],
          ["nom", "Nom"],
          ["pseudo", "Pseudo"],
          ["email", "Adresse e-mail"],
        ].map(([name, label]) => (
          <div
            key={name}
            className="rounded-2xl border-2 border-text bg-white p-4 shadow-[4px_4px_0_rgba(14,11,31,0.75)]"
          >
            <label className="block text-xs font-bold">
              {label}
            </label>

            <input
              type={
                name === "email"
                  ? "email"
                  : "text"
              }
              name={name}
              value={form[name]}
              onChange={handleChange}
              className="mt-2 w-full rounded-xl border-2 border-text bg-gray-50 px-4 py-3 text-sm outline-none focus:bg-white"
            />
          </div>
        ))}

        <div className="rounded-2xl border-2 border-text bg-white p-4 shadow-[4px_4px_0_rgba(14,11,31,0.75)]">
          <label
            htmlFor="Id_villes"
            className="block text-xs font-bold"
          >
            Ville
          </label>

          <select
            id="Id_villes"
            name="Id_villes"
            value={form.Id_villes}
            onChange={handleChange}
            className="mt-2 w-full rounded-xl border-2 border-text bg-gray-50 px-4 py-3 text-sm outline-none"
          >
            <option value="">
              Choisir une ville
            </option>

            {villes.map((ville) => {
              const id =
                ville.Id_villes ?? ville.id;

              return (
                <option key={id} value={id}>
                  {ville.nom ?? ville.name}
                </option>
              );
            })}
          </select>
        </div>

        {error && (
          <div className="rounded-xl border-2 border-red-400 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-xl border-2 border-emerald-500 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            {success}
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-2xl border-2 border-text bg-primary px-5 py-4 text-sm font-bold shadow-[4px_4px_0_rgba(14,11,31,0.85)] disabled:opacity-60"
        >
          {saving
            ? "Enregistrement..."
            : "Enregistrer les modifications"}
        </button>
      </form>
    </section>
  );
}

export default ModifierProfil;