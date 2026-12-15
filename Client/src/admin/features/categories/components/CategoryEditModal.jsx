import { useEffect, useState } from "react";

function CategoryEditModal({
  category,
  isOpen,
  onClose,
  onSave,
  loading = false,
  mode = "edit",
}) {
  const [nom, setNom] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNom(category?.nom || "");
    setError("");
  }, [category, isOpen]);

  if (!isOpen) {
    return null;
  }

  const isCreateMode = mode === "create";

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const trimmedName = nom.trim();

    if (!trimmedName) {
      setError(
        "Le nom de la catégorie est obligatoire.",
      );
      return;
    }

    try {
      if (isCreateMode) {
        await onSave({
          nom: trimmedName,
        });
      } else {
        if (!category?.Id_categories) {
          setError(
            "La catégorie sélectionnée est invalide.",
          );
          return;
        }

        await onSave(
          category.Id_categories,
          {
            nom: trimmedName,
          },
        );
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          `Impossible de ${
            isCreateMode
              ? "créer"
              : "modifier"
          } cette catégorie.`,
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-text/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="category-modal-title"
      onMouseDown={(event) => {
        if (
          event.target ===
            event.currentTarget &&
          !loading
        ) {
          onClose();
        }
      }}
    >
      <div className="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-2xl border-2 border-text bg-white p-5 sm:p-6 shadow-[6px_6px_0_rgba(14,11,31,0.8)]">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2
              id="category-modal-title"
              className="font-display text-xl font-bold text-text"
            >
              {isCreateMode
                ? "Créer une catégorie"
                : "Modifier la catégorie"}
            </h2>

            <p className="mt-1 text-sm text-muted">
              {isCreateMode
                ? "Ajoutez une nouvelle catégorie."
                : "Modifiez le nom de cette catégorie."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Fermer"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 border-text bg-background text-lg font-bold text-text disabled:cursor-not-allowed disabled:opacity-50"
          >
            ×
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-xl border-2 border-text bg-rose-100 px-4 py-3 text-sm font-medium text-text"
          >
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >
          <div>
            <label
              htmlFor="admin-category-name"
              className="mb-2 block text-sm font-semibold text-text"
            >
              Nom
            </label>

            <input
              id="admin-category-name"
              name="nom"
              type="text"
              value={nom}
              onChange={(event) =>
                setNom(event.target.value)
              }
              disabled={loading}
              autoFocus
              placeholder="Ex. Informatique"
              maxLength={100}
              className="w-full rounded-xl border-2 border-text bg-white px-4 py-3 text-sm text-text outline-none transition focus:ring-2 focus:ring-jaune disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border-2 border-text bg-background px-4 py-3 text-sm font-bold text-text transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Annuler
            </button>

            <button
              type="submit"
              disabled={loading}
              className="rounded-xl border-2 border-text bg-jaune px-4 py-3 text-sm font-bold text-text shadow-[3px_3px_0_rgba(14,11,31,0.8)] transition hover:-translate-y-0.5 active:translate-y-0 active:shadow-none disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading
                ? "Enregistrement..."
                : isCreateMode
                  ? "Créer"
                  : "Enregistrer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CategoryEditModal;