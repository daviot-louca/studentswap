import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { searchUsers } from "../../profile/api/profile.api";
import UserAvatar from "../../../shared/components/UserAvatar";
import { useAuth } from "../../../../app/providers/useAuth";
import {
  getBrowserPosition,
  locateAndSave,
} from "../../../shared/location/location";

// Rayons proposés pour « autour de moi » (km)
const RADIUS_OPTIONS = [2, 5, 10, 25, 50];

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000";

function resolvePhotoUrl(value) {
  if (!value) return "";

  if (value.startsWith("http")) {
    return value;
  }

  return `${API_URL}${value.startsWith("/") ? "" : "/"}${value}`;
}

const EMPTY_FILTERS = {
  search: "",
  category: "",
  Id_subCategories: "",
  Id_etatArticle: "",
  Id_typeAnnonce: "",
  region: "",
  Id_villes: "",
  // Autour de moi : rayon en km ; lat/lng seulement pour un visiteur
  rayon: "",
  lat: "",
  lng: "",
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
  const navigate = useNavigate();
  const { user, isAuthenticated, updateUser } = useAuth();

  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");

  const [filters, setFilters] = useState({
    ...EMPTY_FILTERS,
    ...initialFilters,
  });

  // Résultats de la recherche de personnes, associés au terme recherché
  const [peopleResult, setPeopleResult] = useState({
    term: "",
    users: [],
  });

  const peopleTerm = filters.search.trim();
  const peopleLoading = peopleTerm !== peopleResult.term;
  const people = peopleLoading ? [] : peopleResult.users;

  // Recherche de personnes en parallèle des articles
  useEffect(() => {
    if (!isOpen || peopleTerm.length < 2) {
      return undefined;
    }

    let cancelled = false;

    const timeoutId = window.setTimeout(async () => {
      let users = [];

      try {
        users = await searchUsers(peopleTerm);
      } catch (error) {
        console.error("Erreur recherche utilisateurs :", error);
      }

      if (!cancelled) {
        setPeopleResult({ term: peopleTerm, users });
      }
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, [peopleTerm, isOpen]);

  if (!isOpen) {
    return null;
  }

  const updateFilter = (field, value) => {
    setFilters((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const hasPosition = isAuthenticated
    ? Boolean(user?.hasLocation)
    : Boolean(filters.lat && filters.lng);

  // Demande la position (enregistrée sur le profil si connecté)
  const handleLocate = async () => {
    try {
      setLocating(true);
      setLocationError("");

      if (isAuthenticated) {
        await locateAndSave();
        updateUser?.({ hasLocation: true });
        return true;
      }

      const position = await getBrowserPosition();

      setFilters((current) => ({
        ...current,
        lat: String(position.latitude),
        lng: String(position.longitude),
      }));

      return true;
    } catch (error) {
      setLocationError(
        error.response?.data?.message || error.message || "Localisation impossible.",
      );

      return false;
    } finally {
      setLocating(false);
    }
  };

  const handleRadiusChange = async (value) => {
    if (value && !hasPosition) {
      const located = await handleLocate();

      if (!located) {
        return;
      }
    }

    updateFilter("rayon", value);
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
        fixed inset-0 z-[60]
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
                placeholder="Rechercher un article ou une personne..."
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

              {peopleTerm.length >= 2 && (
                <div className="mt-3 overflow-hidden rounded-2xl border border-gray-200">
                  <p className="border-b border-gray-100 bg-background px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-muted">
                    Personnes
                  </p>

                  {peopleLoading ? (
                    <p className="px-4 py-3 text-sm text-muted">
                      Recherche...
                    </p>
                  ) : people.length === 0 ? (
                    <p className="px-4 py-3 text-sm text-muted">
                      Aucune personne trouvée.
                    </p>
                  ) : (
                    <table className="w-full table-fixed text-left text-sm">
                      <thead className="sr-only">
                        <tr>
                          <th scope="col">Personne</th>
                          <th scope="col">Ville</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-gray-100">
                        {people.map((person) => {
                          const photo = resolvePhotoUrl(
                            person.photos?.[0]?.photo,
                          );

                          const openProfile = () => {
                            onClose?.();
                            navigate(`/users/${person.Id_users}`);
                          };

                          return (
                            <tr
                              key={person.Id_users}
                              onClick={openProfile}
                              onKeyDown={(event) => {
                                if (
                                  event.key === "Enter" ||
                                  event.key === " "
                                ) {
                                  event.preventDefault();
                                  openProfile();
                                }
                              }}
                              tabIndex={0}
                              role="link"
                              className="cursor-pointer transition hover:bg-primary/5 focus:bg-primary/5 focus:outline-none"
                            >
                              <td className="px-4 py-3">
                                <div className="flex min-w-0 items-center gap-3">
                                  <UserAvatar
                                    src={photo}
                                    name={person.pseudo}
                                    alt=""
                                    className="h-9 w-9 text-sm"
                                  />

                                  <span className="min-w-0">
                                    <span className="block truncate font-semibold text-text">
                                      {person.pseudo}
                                    </span>

                                    <span className="block truncate text-xs text-muted">
                                      {[person.prenom, person.nom]
                                        .filter(Boolean)
                                        .join(" ")}
                                      {person.ville?.nom && (
                                        <span className="min-[400px]:hidden">
                                          {" · "}
                                          {person.ville.nom}
                                        </span>
                                      )}
                                    </span>
                                  </span>
                                </div>
                              </td>

                              <td className="hidden w-32 truncate px-4 py-3 text-right text-xs text-muted min-[400px]:table-cell sm:w-40">
                                {person.ville?.nom || ""}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </div>
              )}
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

            {/* AUTOUR DE MOI */}
            <div>
              <label
                htmlFor="article-filter-radius"
                className="mb-2 block text-sm font-semibold text-text"
              >
                Autour de moi
              </label>

              <select
                id="article-filter-radius"
                value={filters.rayon}
                disabled={locating}
                onChange={(event) => handleRadiusChange(event.target.value)}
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
                  disabled:opacity-60
                "
              >
                <option value="">Partout</option>
                {RADIUS_OPTIONS.map((radius) => (
                  <option key={radius} value={String(radius)}>
                    À moins de {radius} km
                  </option>
                ))}
              </select>

              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                <span>
                  {locating
                    ? "Localisation en cours…"
                    : hasPosition
                      ? "📍 Position enregistrée. Les plus proches s'affichent en premier."
                      : "Ta position sert à trier les annonces par distance."}
                </span>

                {!locating && (
                  <button
                    type="button"
                    onClick={handleLocate}
                    className="font-semibold text-primary underline-offset-2 hover:underline"
                  >
                    {hasPosition ? "Mettre à jour ma position" : "Activer ma localisation"}
                  </button>
                )}
              </div>

              {locationError && (
                <p role="alert" className="mt-2 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-600">
                  {locationError}
                </p>
              )}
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
            px-5 pt-4
            pb-[calc(1rem+env(safe-area-inset-bottom))]
            sm:px-6 sm:pb-6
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
                text-white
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