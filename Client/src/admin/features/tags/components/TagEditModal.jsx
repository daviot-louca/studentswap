import {
  useEffect,
  useState,
} from "react";

function TagEditModal({
  subCategory,
  isOpen,
  onSave,
  loading = false,
}) {
  const [nom, setNom] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNom("");
    setError("");
  }, [
    subCategory?.Id_subCategories,
    isOpen,
  ]);

  if (!isOpen || !subCategory) {
    return (
      <div className="flex h-full min-h-60 items-center justify-center lg:min-h-140 px-6 text-center">
        <div>
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border-2 border-text bg-white text-xl font-bold text-text">
            #
          </div>

          <p className="font-display text-base font-bold text-text">
            Sélectionnez une sous-catégorie
          </p>

          <p className="mt-1 max-w-55 text-sm leading-5 text-muted">
            Le formulaire d'ajout des tags
            apparaîtra ici.
          </p>
        </div>
      </div>
    );
  }

  const handleSubmit = async (
    event,
  ) => {
    event.preventDefault();
    setError("");

    const trimmedName =
      nom.trim();

    if (!trimmedName) {
      setError(
        "Saisissez au moins un tag.",
      );
      return;
    }

    const tags = trimmedName
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean)
      .filter(
        (tag, index, array) =>
          array.findIndex(
            (value) =>
              value.toLowerCase() ===
              tag.toLowerCase(),
          ) === index,
      );

    if (tags.length === 0) {
      setError(
        "Saisissez au moins un tag valide.",
      );
      return;
    }

    try {
      await onSave({
        nom: tags.join(", "),
        Id_subCategories:
          subCategory.Id_subCategories,
      });

      setNom("");
      setError("");
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Impossible d'ajouter les tags.",
      );
    }
  };

  return (
    <div className="flex h-full flex-col lg:min-h-140">
      <div className="border-b-2 border-text px-5 py-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
          Ajouter
        </p>

        <h2 className="mt-1 font-display text-xl font-bold text-text">
          Nouveaux tags
        </h2>

        <div className="mt-4 rounded-xl border-2 border-text bg-white px-3 py-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wide text-muted">
            Sous-catégorie
          </p>

          <p className="mt-0.5 truncate text-sm font-bold text-text">
            {subCategory.nom}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex flex-1 flex-col p-5"
      >
        <div>
          <label
            htmlFor="admin-tags-input"
            className="mb-2 block text-sm font-bold text-text"
          >
            Tags à ajouter
          </label>

          <textarea
            id="admin-tags-input"
            value={nom}
            onChange={(event) => {
              setNom(
                event.target.value,
              );

              if (error) {
                setError("");
              }
            }}
            disabled={loading}
            placeholder="MacBook, PC portable, Gaming"
            rows={5}
            className="w-full resize-none rounded-xl border-2 border-text bg-white px-4 py-3 text-sm text-text outline-none transition placeholder:text-muted focus:ring-2 focus:ring-jaune disabled:cursor-not-allowed disabled:opacity-60"
          />

          <p className="mt-2 text-xs leading-5 text-muted">
            Séparez plusieurs tags par des
            virgules.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border-2 border-text bg-rose-100 px-3 py-3 text-xs font-semibold text-text"
          >
            {error}
          </div>
        )}

        <div className="mt-auto pt-6">
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl border-2 border-text bg-jaune px-4 py-3 text-sm font-bold text-text shadow-[3px_3px_0_rgba(14,11,31,0.8)] transition hover:-translate-y-0.5 active:translate-y-0 active:shadow-none disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading
              ? "Ajout en cours..."
              : "Ajouter les tags"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default TagEditModal;