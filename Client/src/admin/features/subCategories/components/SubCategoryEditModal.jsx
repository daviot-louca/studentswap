/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from "react";

function SubCategoryEditModal({
  subCategory,
  categories = [],
  isOpen,
  onClose,
  onSave,
  loading = false,
  mode = "edit",
}) {
  const [form, setForm] = useState({
    nom: "",
    Id_categories: "",
  });

  const [error, setError] = useState("");

  const isCreateMode = mode === "create";

  const getCategoryId = (category) => {
    if (!category) {
      return "";
    }

    const id =
      category.Id_categories ??
      category.id_categories ??
      category.id ??
      category.categoryId;

    if (
      id === null ||
      id === undefined ||
      String(id).trim() === ""
    ) {
      return "";
    }

    return String(id);
  };

  const getSubCategoryCategoryId = (
    value,
  ) => {
    if (!value) {
      return "";
    }

    const id =
      value.Id_categories ??
      value.id_categories ??
      value.categoryId ??
      value.category?.Id_categories ??
      value.category?.id_categories ??
      value.category?.id;

    if (
      id === null ||
      id === undefined ||
      String(id).trim() === ""
    ) {
      return "";
    }

    return String(id);
  };

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (subCategory) {
      setForm({
        nom: subCategory.nom || "",
        Id_categories:
          getSubCategoryCategoryId(
            subCategory,
          ),
      });
    } else {
      const defaultCategoryId =
        categories.length === 1
          ? getCategoryId(categories[0])
          : "";

      setForm({
        nom: "",
        Id_categories:
          defaultCategoryId,
      });
    }

    setError("");
  }, [
    subCategory,
    categories,
    isOpen,
  ]);

  if (!isOpen) {
    return null;
  }

  const handleChange = (event) => {
    const { name, value } =
      event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    if (error) {
      setError("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const trimmedName = form.nom.trim();

    // Les IDs sont des UUID : on ne fait PAS de Number().
    const categoryId = String(
      form.Id_categories ?? "",
    ).trim();

    if (!trimmedName) {
      setError(
        "Le nom de la sous-catégorie est obligatoire.",
      );
      return;
    }

    if (!categoryId) {
      setError(
        "La catégorie est obligatoire.",
      );
      return;
    }

    if (
      !isCreateMode &&
      !subCategory?.Id_subCategories
    ) {
      setError(
        "La sous-catégorie sélectionnée est invalide.",
      );
      return;
    }

    const data = {
      nom: trimmedName,

      // IMPORTANT :
      // on conserve l'UUID tel quel.
      Id_categories: categoryId,
    };

    console.log(
      "Données sous-catégorie envoyées :",
      data,
    );

    try {
      if (isCreateMode) {
        await onSave(data);
      } else {
        await onSave(
          subCategory.Id_subCategories,
          data,
        );
      }
    } catch (err) {
      console.error(
        "Erreur sauvegarde sous-catégorie :",
        err,
      );

      setError(
        err?.response?.data?.message ||
          `Impossible de ${
            isCreateMode
              ? "créer"
              : "modifier"
          } cette sous-catégorie.`,
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-text/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="subcategory-modal-title"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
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
              id="subcategory-modal-title"
              className="font-display text-xl font-bold text-text"
            >
              {isCreateMode
                ? "Créer une sous-catégorie"
                : "Modifier la sous-catégorie"}
            </h2>

            <p className="mt-1 text-sm text-muted">
              {isCreateMode
                ? "Ajoutez une sous-catégorie et rattachez-la à une catégorie."
                : "Modifiez le nom ou la catégorie de cette sous-catégorie."}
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
              htmlFor="admin-subcategory-name"
              className="mb-2 block text-sm font-semibold text-text"
            >
              Nom
            </label>

            <input
              id="admin-subcategory-name"
              name="nom"
              type="text"
              value={form.nom}
              onChange={handleChange}
              disabled={loading}
              autoFocus
              placeholder="Ex. Ordinateurs"
              maxLength={100}
              className="w-full rounded-xl border-2 border-text bg-white px-4 py-3 text-sm text-text outline-none transition focus:ring-2 focus:ring-jaune disabled:cursor-not-allowed disabled:opacity-60"
            />
          </div>

          <div>
            <label
              htmlFor="admin-subcategory-category"
              className="mb-2 block text-sm font-semibold text-text"
            >
              Catégorie
            </label>

            <select
              id="admin-subcategory-category"
              name="Id_categories"
              value={form.Id_categories}
              onChange={handleChange}
              disabled={
                loading ||
                categories.length === 0
              }
              className="w-full rounded-xl border-2 border-text bg-white px-4 py-3 text-sm text-text outline-none transition focus:ring-2 focus:ring-jaune disabled:cursor-not-allowed disabled:opacity-60"
            >
              <option value="">
                Sélectionner une catégorie
              </option>

              {categories.map((category) => {
                const categoryId =
                  getCategoryId(category);

                return (
                  <option
                    key={categoryId}
                    value={categoryId}
                  >
                    {category.nom ||
                      category.name ||
                      "Catégorie sans nom"}
                  </option>
                );
              })}
            </select>

            {categories.length === 0 && (
              <p className="mt-2 text-xs font-medium text-muted">
                Aucune catégorie disponible.
              </p>
            )}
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
              disabled={
                loading ||
                categories.length === 0
              }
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

export default SubCategoryEditModal;