import ArticleFormField from "./ArticleFormField";
import ArticleCategoryFields from "./ArticleCategoryFields";
import ArticleImageUpload from "./ArticleImageUpload";

function ArticleForm({
  form,
  categories,
  subCategories,
  etats,
  typesAnnonce,
  images,
  error,
  success,
  isSubmitting,
  onChange,
  onCategoryChange,
  onTypeAnnonceChange,
  onImageChange,
  onSubmit,
  submitLabel = "Publier l'annonce",
  isSubCategoryAuto = false,
  onTextBlur,
}) {
  const selectedType = typesAnnonce.find(
    (type) =>
      String(
        type?.Id_typeAnnonce ?? type?.id,
      ) === String(form.typeAnnonceId),
  );

  const typeName = (
    selectedType?.nom ||
    selectedType?.name ||
    ""
  )
    .trim()
    .toLowerCase();

  const isExchange =
    typeName === "échange" ||
    typeName === "echange";

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-5 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-gray-100 sm:space-y-6 sm:p-6"
    >
      {error && (
        <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {success}
        </div>
      )}

      <ArticleImageUpload
        images={images}
        onChange={onImageChange}
      />

      <ArticleFormField
        label="Titre"
        id="titre"
        value={form.titre}
        onChange={(event) =>
          onChange(
            "titre",
            event.target.value,
          )
        }
        onBlur={onTextBlur}
        placeholder="Ex. Calculatrice Casio"
        maxLength={150}
        required
      />

      <ArticleFormField
        label="Description"
        id="description"
        type="textarea"
        value={form.description}
        onChange={(event) =>
          onChange(
            "description",
            event.target.value,
          )
        }
        onBlur={onTextBlur}
        placeholder="Décris ton article, son état..."
        maxLength={1000}
        rows={5}
        required
      />

      <ArticleCategoryFields
        categories={categories}
        subCategories={subCategories}
        etats={etats}
        categoryId={form.categoryId}
        subCategoryId={form.subCategoryId}
        etatId={form.etatId}
        isSubCategoryAuto={isSubCategoryAuto}
        onCategoryChange={
          onCategoryChange
        }
        onSubCategoryChange={(event) =>
          onChange(
            "subCategoryId",
            event.target.value,
          )
        }
        onEtatChange={(event) =>
          onChange(
            "etatId",
            event.target.value,
          )
        }
      />

      <div>
        <label
          htmlFor="typeAnnonce"
          className="mb-2 block text-sm font-semibold text-text"
        >
          Type d'annonce
          <span className="ml-1 text-primary">
            *
          </span>
        </label>

        <select
          id="typeAnnonce"
          value={form.typeAnnonceId}
          onChange={onTypeAnnonceChange}
          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
          required
        >
          <option value="">
            Choisir un type
          </option>

          {typesAnnonce.map((type) => {
            const id =
              type?.Id_typeAnnonce ??
              type?.id;

            return (
              <option key={id} value={id}>
                {type?.nom ||
                  type?.name ||
                  "Sans nom"}
              </option>
            );
          })}
        </select>
      </div>

      {isExchange && (
        <div>
          <label
            htmlFor="souhaiteEchange"
            className="mb-2 block text-sm font-semibold text-text"
          >
            Que recherches-tu en échange ?
            <span className="ml-1 text-primary">
              *
            </span>
          </label>

          <textarea
            id="souhaiteEchange"
            value={form.souhaiteEchange}
            onChange={(event) =>
              onChange(
                "souhaiteEchange",
                event.target.value,
              )
            }
            placeholder="Ex. Calculatrice, livres de maths, casque audio"
            maxLength={1000}
            rows={4}
            required
            className="w-full resize-none rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-primary focus:ring-2 focus:ring-primary/10"
          />

          <p className="mt-2 text-xs text-muted">
            Sépare les différentes possibilités
            avec des virgules.
          </p>
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-xl bg-bleu px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting
          ? "Enregistrement..."
          : submitLabel}
      </button>
    </form>
  );
}

export default ArticleForm;
