import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, Trash2 } from "lucide-react";

import {
  deleteMyPhoto,
  getMyProfile,
  getVilles,
  uploadMyPhoto,
  updateMyProfile,
} from "../api/profile.api";
import UserAvatar from "../../../shared/components/UserAvatar";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "https://swapply.loucadaviot.fr";

/**
 * Construit l'URL de la photo.
 *
 * Le backend peut renvoyer :
 * - une URL complète
 * - /uploads/photo.jpg
 * - uploads/photo.jpg
 * - photo.jpg
 */
function resolvePhotoUrl(value) {
  if (!value) return "";

  // Si ce n'est pas une chaîne, on évite une erreur avec startsWith()
  if (typeof value !== "string") {
    return "";
  }

  // URL déjà complète ou preview locale
  if (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("blob:")
  ) {
    return value;
  }

  // Le backend renvoie déjà un chemin complet
  if (value.startsWith("/uploads/")) {
    return `${API_URL}${value}`;
  }

  if (value.startsWith("uploads/")) {
    return `${API_URL}/${value}`;
  }

  // Si le backend renvoie uniquement le nom du fichier
  return `${API_URL}/uploads/${value}`;
}

function getInitials(user) {
  return user?.pseudo?.[0]?.toUpperCase() || "U";
}

function ModifierProfil() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [profile, setProfile] = useState(null);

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
  const [photoLoading, setPhotoLoading] = useState(false);

  const [preview, setPreview] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  /*
   * Récupération de la photo depuis le profil.
   *
   * On accepte plusieurs structures possibles afin d'éviter
   * que l'affichage casse si le backend change légèrement.
   */
  const photo =
    profile?.photos?.[0]?.photo ||
    profile?.photos?.[0]?.url ||
    profile?.photos?.[0]?.path ||
    profile?.photo ||
    "";

  const photoUrl = preview || resolvePhotoUrl(photo);

  /*
   * Chargement du profil et des villes.
   */
  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const [user, villesData] = await Promise.all([
          getMyProfile(),
          getVilles(),
        ]);

        setProfile(user);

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

  /*
   * Nettoyage des previews temporaires.
   */
  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  /*
   * Upload d'une nouvelle photo.
   */
  const handlePhotoChange = async (event) => {
    const file = event.target.files?.[0];

    // Permet de sélectionner à nouveau le même fichier
    event.target.value = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Choisissez une image JPG, PNG ou WebP.");
      setSuccess("");
      return;
    }

    // La photo est réduite avant l'envoi : seule une image énorme est refusée
    if (file.size > 30 * 1024 * 1024) {
      setError("La photo ne doit pas dépasser 30 Mo.");
      setSuccess("");
      return;
    }

    const nextPreview = URL.createObjectURL(file);

    setPreview(nextPreview);
    setError("");
    setSuccess("");

    try {
      setPhotoLoading(true);

      /*
       * Upload vers le backend.
       */
      await uploadMyPhoto(file);

      /*
       * On recharge le profil depuis le backend.
       *
       * C'est volontaire : cela garantit que profile.photos
       * possède exactement la même structure que celle utilisée
       * par GET /users/me.
       */
      const updatedProfile = await getMyProfile();
      console.log("PROFIL APRÈS UPLOAD :", updatedProfile);

      console.log("PHOTOS :", updatedProfile?.photos);
      
      console.log("PHOTO :", updatedProfile?.photos?.[0]);
      setProfile(updatedProfile);

      setSuccess("Photo de profil mise à jour.");

      URL.revokeObjectURL(nextPreview);
      setPreview("");
    } catch (requestError) {
      console.error(
        "Erreur upload photo :",
        requestError,
      );

      console.error(
        "Statut :",
        requestError.response?.status,
      );

      console.error(
        "Réponse backend :",
        requestError.response?.data,
      );

      URL.revokeObjectURL(nextPreview);
      setPreview("");

      setError(
        requestError.response?.data?.message ||
        requestError.response?.data?.error ||
        "Impossible d'envoyer la photo.",
      );
    } finally {
      setPhotoLoading(false);
    }
  };

  /*
   * Suppression de la photo.
   */
  const handlePhotoDelete = async () => {
    const photoId =
      profile?.photos?.[0]?.Id_usersPhotos ||
      profile?.photos?.[0]?.id;

    if (!photoId || photoLoading) return;

    if (
      !window.confirm(
        "Supprimer votre photo de profil ?",
      )
    ) {
      return;
    }

    try {
      setPhotoLoading(true);
      setError("");
      setSuccess("");

      await deleteMyPhoto(photoId);

      /*
       * On recharge le profil pour être certain d'avoir
       * l'état réel retourné par le backend.
       */
      const updatedProfile = await getMyProfile();

      setProfile(updatedProfile);

      setSuccess("Photo de profil supprimée.");
    } catch (requestError) {
      console.error(
        "Erreur suppression photo :",
        requestError,
      );

      setError(
        requestError.response?.data?.message ||
        requestError.response?.data?.error ||
        "Impossible de supprimer la photo.",
      );
    } finally {
      setPhotoLoading(false);
    }
  };

  /*
   * Gestion des champs du formulaire.
   */
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  /*
   * Enregistrement du profil.
   */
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

  /*
   * Gestion d'une image qui ne peut pas être chargée.
   */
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
    <section className="h-full overflow-y-auto pb-6 px-1.5 pt-1">
      <div className="rounded-4xl bg-bleu p-5 shadow-[5px_5px_0_rgba(14,11,31,0.85)]">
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

        <div className="mt-6 flex flex-col items-center">
          <div className="relative">
            <UserAvatar
              src={photoUrl}
              name={getInitials(profile || form)}
              alt={form.pseudo || "Ma photo de profil"}
              className="h-24 w-24 border-4 border-text text-3xl shadow-[4px_4px_0_rgba(14,11,31,0.9)]"
            />

            <button
              type="button"
              onClick={() =>
                fileInputRef.current?.click()
              }
              disabled={photoLoading}
              className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white text-text shadow-[2px_2px_0_rgba(14,11,31,0.9)] disabled:opacity-50"
              aria-label="Changer la photo"
              title="Changer la photo"
            >
              <Camera
                size={16}
                color="white"
              />
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoChange}
              className="hidden"
            />
          </div>

          <p className="mt-3 text-xs text-white/80">
            JPG, PNG ou WebP · 5 Mo maximum
          </p>

          {photo && (
            <button
              type="button"
              onClick={handlePhotoDelete}
              disabled={photoLoading}
              className="mt-2 flex items-center gap-1 text-xs font-semibold text-white underline disabled:opacity-50"
            >
              <Trash2 size={14} />
              Supprimer la photo
            </button>
          )}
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
                ville.Id_villes ??
                ville.id;

              return (
                <option
                  key={id}
                  value={id}
                >
                  {ville.nom ??
                    ville.name}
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