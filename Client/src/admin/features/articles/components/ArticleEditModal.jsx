import { useState } from "react";

function ArticleEditModal({
  article,
  isOpen,
  onClose,
  onSave,
  loading = false,
}) {
  const [form, setForm] = useState(() => ({
    titre: article?.titre || "",
    description: article?.description || "",
  }));

  const [error, setError] = useState("");

  if (!isOpen || !article) {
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

    if (!form.titre.trim()) {
      setError("Le titre est obligatoire.");
      return;
    }

    try {
      await onSave(article.Id_articles, {
        titre: form.titre.trim(),
        description: form.description.trim(),
      });
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Impossible de modifier cet article.",
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-text/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-edit-title"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !loading
        ) {
          onClose();
        }
      }}
    >
      <div className="max-h-[calc(100dvh-2rem)] w-full max-w-2xl overflow-y-auto rounded-2xl border-2 border-text bg-white p-5 sm:p-6 shadow-[6px_6px_0_rgba(14,11,31,0.8)]">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2
              id="article-edit-title"
              className="font-display text-xl font-bold text-text"
            >
              Modifier l'article
            </h2>

            <p className="mt-1 text-sm text-muted">
              Modifiez les informations principales de l'article.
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
              htmlFor="admin-article-titre"
              className="mb-2 block text-sm font-semibold text-text"
            >
              Titre
            </label>

            <input
              id="admin-article-titre"
              name="titre"
              type="text"
              value={form.titre}
              onChange={handleChange}
              disabled={loading}
              maxLength={255}
              className="w-full rounded-xl border-2 border-text bg-white px-4 py-3 text-sm text-text outline-none transition focus:ring-2 focus:ring-jaune disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>

          <div>
            <label
              htmlFor="admin-article-description"
              className="mb-2 block text-sm font-semibold text-text"
            >
              Description
            </label>

            <textarea
              id="admin-article-description"
              name="description"
              value={form.description}
              onChange={handleChange}
              disabled={loading}
              rows={6}
              className="w-full resize-y rounded-xl border-2 border-text bg-white px-4 py-3 text-sm text-text outline-none transition focus:ring-2 focus:ring-jaune disabled:cursor-not-allowed disabled:opacity-60"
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
                : "Enregistrer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ArticleEditModal;