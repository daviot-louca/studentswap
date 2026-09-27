import { useState } from "react";

const EMPTY_FILTERS = {
  search: "",
  category: "",
  Id_subCategories: "",
  Id_etatArticle: "",
  Id_typeAnnonce: "",
  region: "",
  Id_villes: "",
};

function getItemId(item, type = "") {
  if (!item || typeof item !== "object") {
    return "";
  }

  if (type === "typeAnnonce") {
    return String(
      item.Id_typeAnnonce ??
        item.id ??
        "",
    );
  }

  if (type === "category") {
    return String(
      item.Id_categories ??
        item.Id_category ??
        item.id ??
        "",
    );
  }

  if (type === "subcategory") {
    return String(
      item.Id_subCategories ??
        item.Id_subCategory ??
        item.id ??
        "",
    );
  }

  if (type === "state") {
    return String(
      item.Id_etatArticle ??
        item.id ??
        "",
    );
  }

  if (type === "region") {
    return String(
      item.Id_regions ??
        item.Id_region ??
        item.id ??
        "",
    );
  }

  if (type === "city") {
    return String(
      item.Id_villes ??
        item.Id_ville ??
        item.id ??
        "",
    );
  }

  return String(item.id ?? "");
}

function getItemName(item) {
  if (!item || typeof item !== "object") {
    return "";
  }

  return (
    item.nom ??
    item.name ??
    item.libelle ??
    item.label ??
    item.titre ??
    item.title ??
    ""
  );
}

function ArticleFilters({
  isOpen = false,
  onClose,
  onApply,
  initialFilters = EMPTY_FILTERS,
  categories = [],
  subCategories = [],
  etatsArticles = [],
  typesAnnonce = [],
  regions = [],
  villes = [],
}) {
  const [filters, setFilters] = useState({
    ...EMPTY_FILTERS,
    ...initialFilters,
  });

  if (!isOpen) {
    return null;
  }

  const updateFilter = (field, value) => {
    setFilters((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleReset = () => {
    const resetFilters = {
      ...EMPTY_FILTERS,
    };

    setFilters(resetFilters);
    onApply?.(resetFilters);
    onClose?.();
  };

  const handleApply = (event) => {
    event.preventDefault();

    const appliedFilters = {
      ...EMPTY_FILTERS,
      ...filters,
    };

    onApply?.(appliedFilters);
    onClose?.();
  };

  return (
    <div
      className="
        fixed inset-0 z-50
        flex items-end justify-center
        bg-black/50
        p-0
        backdrop-blur-[2px]
        sm:items-center
        sm:p-4
      "
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose?.();
        }
      }}
    >
      <div
        className="
          flex
          max-h-[94dvh]
          w-full
          flex-col
          overflow-hidden
          rounded-t-[28px]
          bg-white
          shadow-2xl
          sm:max-h-[90dvh]
          sm:max-w-2xl
          sm:rounded-3xl
        "
        role="dialog"
        aria-modal="true"
        aria-labelledby="article-filters-title"
      >
        {/* HEADER */}
        <div
          className="
            flex shrink-0
            items-start justify-between
            gap-4
            border-b border-gray-100
            px-5 py-4
            sm:px-6 sm:py-5
          "
        >
          <div className="min-w-0">
            <h2
              id="article-filters-title"
              className="text-lg font-bold text-text sm:text-xl"
            >
              Filtrer les articles
            </h2>

            <p className="mt-1 max-w-md text-xs leading-5 text-muted sm:text-sm">
              Affine les articles que tu souhaites découvrir.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="
              flex
              h-10 w-10
              shrink-0
              items-center justify-center
              rounded-full
              bg-gray-100
              text-xl
              text-gray-600
              transition
              hover:bg-gray-200
              active:scale-95
            "
            aria-label="Fermer les filtres"
          >
            ×
          </button>
        </div>

        {/* CONTENU */}
        <div
          className="
            min-h-0
            flex-1
            overflow-y-auto
            overscroll-contain
          "
        >
          <form
            id="article-filters-form"
            onSubmit={handleApply}
            className="
              space-y-5
              px-5 py-5
              sm:px-6 sm:py-6
            "
          >
            {/* RECHERCHE */}
            <div>
              <label
                htmlFor="article-filter-search"
                className="mb-2 block text-sm font-semibold text-text"
              >
                Recherche
              </label>

              <input
                id="article-filter-search"
                type="search"
                value={filters.search}
                onChange={(event) =>
                  updateFilter(
                    "search",
                    event.target.value,
                  )
                }
                placeholder="Rechercher un article..."
                className="
                  h-12
                  w-full
                  rounded-2xl
                  border border-gray-200
                  bg-white
                  px-4
                  text-sm
                  text-text
                  outline-none
                  transition
                  placeholder:text-gray-400
                  focus:border-primary
                  focus:ring-2
                  focus:ring-primary/10
                "
              />
            </div>

            {/* FILTRES */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* CATEGORIE */}
              <div>
                <label
                  htmlFor="article-filter-category"
                  className="mb-2 block text-sm font-semibold text-text"
                >
                  Catégorie
                </label>

                <select
                  id="article-filter-category"
                  value={filters.category}
                  onChange={(event) =>
                    updateFilter(
                      "category",
                      event.target.value,
                    )
                  }
                  className="
                    h-12
                    w-full
                    rounded-2xl
                    border border-gray-200
                    bg-white
                    px-4
                    text-sm
                    text-text
                    outline-none
                    transition
                    focus:border-primary
                    focus:ring-2
                    focus:ring-primary/10
                  "
                >
                  <option value="">Toutes</option>

                  {categories.map(
                    (category, index) => {
                      const id =
                        getItemId(
                          category,
                          "category",
                        ) ||
                        `category-${index}`;

                      const name =
                        getItemName(category);

                      return (
                        <option
                          key={`${id}-category-${index}`}
                          value={id}
                        >
                          {name ||
                            "Catégorie sans nom"}
                        </option>
                      );
                    },
                  )}
                </select>
              </div>

              {/* SOUS-CATEGORIE */}
              <div>
                <label
                  htmlFor="article-filter-subcategory"
                  className="mb-2 block text-sm font-semibold text-text"
                >
                  Sous-catégorie
                </label>

                <select
                  id="article-filter-subcategory"
                  value={filters.Id_subCategories}
                  onChange={(event) =>
                    updateFilter(
                      "Id_subCategories",
                      event.target.value,
                    )
                  }
                  className="
                    h-12
                    w-full
                    rounded-2xl
                    border border-gray-200
                    bg-white
                    px-4
                    text-sm
                    text-text
                    outline-none
                    transition
                    focus:border-primary
                    focus:ring-2
                    focus:ring-primary/10
                  "
                >
                  <option value="">Toutes</option>

                  {subCategories.map(
                    (
                      subCategory,
                      index,
                    ) => {
                      const id =
                        getItemId(
                          subCategory,
                          "subcategory",
                        ) ||
                        `subcategory-${index}`;

                      const name =
                        getItemName(
                          subCategory,
                        );

                      return (
                        <option
                          key={`${id}-subcategory-${index}`}
                          value={id}
                        >
                          {name ||
                            "Sous-catégorie sans nom"}
                        </option>
                      );
                    },
                  )}
                </select>
              </div>

              {/* ETAT */}
              <div>
                <label
                  htmlFor="article-filter-state"
                  className="mb-2 block text-sm font-semibold text-text"
                >
                  État
                </label>

                <select
                  id="article-filter-state"
                  value={filters.Id_etatArticle}
                  onChange={(event) =>
                    updateFilter(
                      "Id_etatArticle",
                      event.target.value,
                    )
                  }
                  className="
                    h-12
                    w-full
                    rounded-2xl
                    border border-gray-200
                    bg-white
                    px-4
                    text-sm
                    text-text
                    outline-none
                    transition
                    focus:border-primary
                    focus:ring-2
                    focus:ring-primary/10
                  "
                >
                  <option value="">Tous</option>

                  {etatsArticles.map(
                    (etat, index) => {
                      const id =
                        getItemId(
                          etat,
                          "state",
                        ) ||
                        `state-${index}`;

                      const name =
                        getItemName(etat);

                      return (
                        <option
                          key={`${id}-state-${index}`}
                          value={id}
                        >
                          {name ||
                            "État sans nom"}
                        </option>
                      );
                    },
                  )}
                </select>
              </div>

              {/* TYPE D'ANNONCE */}
              <div>
                <label
                  htmlFor="article-filter-type-annonce"
                  className="mb-2 block text-sm font-semibold text-text"
                >
                  Type d'annonce
                </label>

                <select
                  id="article-filter-type-annonce"
                  value={filters.Id_typeAnnonce}
                  onChange={(event) =>
                    updateFilter(
                      "Id_typeAnnonce",
                      event.target.value,
                    )
                  }
                  className="
                    h-12
                    w-full
                    rounded-2xl
                    border border-gray-200
                    bg-white
                    px-4
                    text-sm
                    text-text
                    outline-none
                    transition
                    focus:border-primary
                    focus:ring-2
                    focus:ring-primary/10
                  "
                >
                  <option value="">Tous</option>

                  {typesAnnonce.map(
                    (typeAnnonce, index) => {
                      const id =
                        getItemId(
                          typeAnnonce,
                          "typeAnnonce",
                        ) ||
                        `type-annonce-${index}`;

                      const name =
                        getItemName(typeAnnonce);

                      return (
                        <option
                          key={`${id}-type-annonce-${index}`}
                          value={id}
                        >
                          {name ||
                            "Type d'annonce sans nom"}
                        </option>
                      );
                    },
                  )}
                </select>
              </div>

              {/* REGION */}
              <div>
                <label
                  htmlFor="article-filter-region"
                  className="mb-2 block text-sm font-semibold text-text"
                >
                  Région
                </label>

                <select
                  id="article-filter-region"
                  value={filters.region}
                  onChange={(event) =>
                    updateFilter(
                      "region",
                      event.target.value,
                    )
                  }
                  className="
                    h-12
                    w-full
                    rounded-2xl
                    border border-gray-200
                    bg-white
                    px-4
                    text-sm
                    text-text
                    outline-none
                    transition
                    focus:border-primary
                    focus:ring-2
                    focus:ring-primary/10
                  "
                >
                  <option value="">Toutes</option>

                  {regions.map(
                    (region, index) => {
                      const id =
                        getItemId(
                          region,
                          "region",
                        ) ||
                        `region-${index}`;

                      const name =
                        getItemName(region);

                      return (
                        <option
                          key={`${id}-region-${index}`}
                          value={id}
                        >
                          {name ||
                            "Région sans nom"}
                        </option>
                      );
                    },
                  )}
                </select>
              </div>
            </div>

            {/* VILLE */}
            <div>
              <label
                htmlFor="article-filter-city"
                className="mb-2 block text-sm font-semibold text-text"
              >
                Ville
              </label>

              <select
                id="article-filter-city"
                value={filters.Id_villes}
                onChange={(event) =>
                  updateFilter(
                    "Id_villes",
                    event.target.value,
                  )
                }
                className="
                  h-12
                  w-full
                  rounded-2xl
                  border border-gray-200
                  bg-white
                  px-4
                  text-sm
                  text-text
                  outline-none
                  transition
                  focus:border-primary
                  focus:ring-2
                  focus:ring-primary/10
                "
              >
                <option value="">
                  Toutes les villes
                </option>

                {villes.map(
                  (ville, index) => {
                    const id =
                      getItemId(
                        ville,
                        "city",
                      ) ||
                      `city-${index}`;

                    const name =
                      getItemName(ville);

                    return (
                      <option
                        key={`${id}-city-${index}`}
                        value={id}
                      >
                        {name ||
                          "Ville sans nom"}
                      </option>
                    );
                  },
                )}
              </select>
            </div>
          </form>
        </div>

        {/* ACTIONS */}
        <div
          className="
            shrink-0
            border-t border-gray-100
            bg-white
            px-5 py-6 pb-25
            sm:px-6
          "
        >
          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleReset}
              className="
                h-12
                w-full
                rounded-2xl
                border border-gray-200
                bg-white
                px-4
                text-sm
                font-semibold
                text-text
                transition
                hover:bg-gray-50
                active:scale-[0.98]
                sm:flex-1
              "
            >
              Réinitialiser
            </button>

            <button
              type="submit"
              form="article-filters-form"
              className="
                h-12
                w-full
                rounded-2xl
                bg-primary
                px-4
                text-sm
                font-semibold
                text-text
                transition
                hover:bg-primary-dark
                active:scale-[0.98]
                sm:flex-1
              "
            >
              Appliquer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ArticleFilters;