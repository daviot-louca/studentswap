/* eslint-disable react-hooks/set-state-in-effect */

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import TagTable from "../components/TagTable";
import TagEditModal from "../components/TagEditModal";

import {
  getAdminTags,
  createAdminTag,
  deleteAdminTag,
} from "../api/tags.api";

import {
  getAdminSubCategories,
} from "../../subCategories/api/subcategories.api.js";

/*
 * =========================================================
 * NORMALISATION SOUS-CATÉGORIE
 * =========================================================
 */

const normalizeSubCategory = (subCategory) => {
  if (!subCategory) return null;

  const data =
    subCategory.dataValues ||
    subCategory;

  const id =
    data.Id_subCategories ??
    data.Id_subcategories ??
    data.Id_subCategory ??
    data.Id_subcategory ??
    data.id_subCategories ??
    data.id_subcategories ??
    data.id_subCategory ??
    data.id_subcategory ??
    data.subCategoryId ??
    data.subcategoryId ??
    data.id ??
    data.Id ??
    data.ID ??
    null;

  return {
    ...data,

    Id_subCategories:
      id !== null &&
        id !== undefined &&
        String(id).trim() !== ""
        ? String(id)
        : null,
  };
};

/*
 * =========================================================
 * EXTRAIRE LES SOUS-CATÉGORIES
 * =========================================================
 */

const extractSubCategories = (response) => {
  if (!response) return [];

  if (Array.isArray(response)) {
    return response;
  }

  if (Array.isArray(response.subCategories)) {
    return response.subCategories;
  }

  if (Array.isArray(response.subcategories)) {
    return response.subcategories;
  }

  if (Array.isArray(response.rows)) {
    return response.rows;
  }

  if (Array.isArray(response.data)) {
    return response.data;
  }

  if (Array.isArray(response.data?.subCategories)) {
    return response.data.subCategories;
  }

  if (Array.isArray(response.data?.subcategories)) {
    return response.data.subcategories;
  }

  if (Array.isArray(response.data?.rows)) {
    return response.data.rows;
  }

  return [];
};

function AdminTags() {
  const [tags, setTags] = useState([]);

  const [tagSearch, setTagSearch] =
    useState("");

  const [
    subCategorySearch,
    setSubCategorySearch,
  ] = useState("");

  const [subCategories, setSubCategories] =
    useState([]);

  const [
    selectedSubCategoryId,
    setSelectedSubCategoryId,
  ] = useState(null);

  const [
    selectedSubCategory,
    setSelectedSubCategory,
  ] = useState(null);

  const [
    subCategoriesLoading,
    setSubCategoriesLoading,
  ] = useState(true);

  const [tagsLoading, setTagsLoading] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  const [
    deletingTagId,
    setDeletingTagId,
  ] = useState(null);

  const [error, setError] =
    useState("");

  /*
   * =========================================================
   * ID SOUS-CATÉGORIE
   * =========================================================
   */

  const getSubCategoryId =
    useCallback((subCategory) => {
      if (!subCategory) return null;

      const data =
        subCategory.dataValues ||
        subCategory;

      const id =
        data.Id_subCategories;

      if (
        id === undefined ||
        id === null ||
        String(id).trim() === ""
      ) {
        return null;
      }

      return String(id);
    }, []);

  /*
   * =========================================================
   * NOMBRE DE TAGS
   * =========================================================
   *
   * Le compteur est stocké directement dans
   * l'objet de la sous-catégorie après chargement
   * des tags.
   */

  const getTagsCount = (subCategory) => {
    if (!subCategory) return 0;

    const data =
      subCategory.dataValues ||
      subCategory;

    if (
      data.tagsCount !== undefined &&
      data.tagsCount !== null
    ) {
      return Number(data.tagsCount) || 0;
    }

    if (
      data.tags_count !== undefined &&
      data.tags_count !== null
    ) {
      return Number(data.tags_count) || 0;
    }

    if (Array.isArray(data.tags)) {
      return data.tags.length;
    }

    if (Array.isArray(data.Tags)) {
      return data.Tags.length;
    }

    return 0;
  };

  /*
   * =========================================================
   * CHARGER LES SOUS-CATÉGORIES
   * =========================================================
   */

  const loadSubCategories =
    useCallback(async () => {
      try {
        setSubCategoriesLoading(true);
        setError("");

        /*
         * Le backend limite à 100 par page :
         * on charge toutes les pages.
         */
        const rawSubCategories = [];
        let page = 1;
        let totalPages = 1;

        do {
          const response =
            await getAdminSubCategories({
              page,
              limit: 100,
            });

          rawSubCategories.push(
            ...extractSubCategories(response),
          );

          totalPages =
            response?.pagination?.totalPages || 1;
          page += 1;
        } while (page <= totalPages);

        const normalizedSubCategories =
          rawSubCategories
            .map(normalizeSubCategory)
            .filter(Boolean);

        console.log(
          "SOUS-CATÉGORIES :",
          normalizedSubCategories,
        );

        /*
         * On conserve les compteurs déjà calculés
         * lorsque les sous-catégories sont rechargées.
         */

        setSubCategories(
          (current) =>
            normalizedSubCategories.map(
              (subCategory) => {
                const id =
                  getSubCategoryId(
                    subCategory,
                  );

                const previous =
                  current.find(
                    (item) =>
                      getSubCategoryId(
                        item,
                      ) === id,
                  );

                if (
                  previous &&
                  previous.tagsCount !==
                  undefined
                ) {
                  return {
                    ...subCategory,
                    tagsCount:
                      previous.tagsCount,
                  };
                }

                return subCategory;
              },
            ),
        );

        if (
          normalizedSubCategories.length ===
          0
        ) {
          setSelectedSubCategoryId(null);
          setSelectedSubCategory(null);
          setTags([]);

          return;
        }

        setSelectedSubCategoryId(
          (currentId) => {
            if (
              currentId !== null &&
              currentId !== undefined
            ) {
              const current =
                normalizedSubCategories.find(
                  (subCategory) =>
                    getSubCategoryId(
                      subCategory,
                    ) ===
                    String(currentId),
                );

              if (current) {
                return String(currentId);
              }
            }

            const firstValid =
              normalizedSubCategories.find(
                (subCategory) =>
                  getSubCategoryId(
                    subCategory,
                  ) !== null,
              );

            return firstValid
              ? getSubCategoryId(
                firstValid,
              )
              : null;
          },
        );
      } catch (err) {
        console.error(
          "Erreur sous-catégories :",
          err,
        );

        setError(
          err?.response?.data?.message ||
          "Impossible de récupérer les sous-catégories.",
        );
      } finally {
        setSubCategoriesLoading(false);
      }
    }, [getSubCategoryId]);

  /*
   * =========================================================
   * CHARGER LES TAGS
   * =========================================================
   */

  const loadTags = useCallback(
    async (subCategoryId) => {
      if (
        subCategoryId === null ||
        subCategoryId === undefined ||
        String(subCategoryId).trim() === ""
      ) {
        setTags([]);
        return;
      }

      const id =
        String(subCategoryId);

      try {
        setTagsLoading(true);
        setError("");

        /*
         * Le backend limite à 100 tags par page :
         * on charge toutes les pages.
         */
        const loadedTags = [];
        let page = 1;
        let totalPages = 1;

        do {
          const data =
            await getAdminTags({
              page,
              limit: 100,
              subCategoryId: id,
            });

          /*
           * Supporte plusieurs formats de réponse API.
           */
          loadedTags.push(
            ...(Array.isArray(data?.tags)
              ? data.tags
              : Array.isArray(data?.rows)
                ? data.rows
                : Array.isArray(data?.data)
                  ? data.data
                  : []),
          );

          totalPages =
            data?.pagination?.totalPages || 1;
          page += 1;
        } while (page <= totalPages);

        console.log(
          "NOMBRE DE TAGS :",
          loadedTags.length,
        );

        setTags(loadedTags);

        /*
         * IMPORTANT :
         * on injecte le nombre réel de tags
         * dans la sous-catégorie concernée.
         */

        setSubCategories(
          (current) =>
            current.map(
              (subCategory) => {
                const currentId =
                  getSubCategoryId(
                    subCategory,
                  );

                if (
                  currentId === id
                ) {
                  return {
                    ...subCategory,
                    tagsCount:
                      loadedTags.length,
                  };
                }

                return subCategory;
              },
            ),
        );
      } catch (err) {
        console.error(
          "Erreur tags :",
          err,
        );

        setError(
          err?.response?.data?.message ||
          "Impossible de récupérer les tags.",
        );

        setTags([]);
      } finally {
        setTagsLoading(false);
      }
    },
    [getSubCategoryId],
  );

  /*
   * =========================================================
   * INITIALISATION
   * =========================================================
   */

  useEffect(() => {
    loadSubCategories();
  }, [loadSubCategories]);

  /*
   * =========================================================
   * SOUS-CATÉGORIE ACTIVE
   * =========================================================
   */

  useEffect(() => {
    if (!selectedSubCategoryId) {
      setSelectedSubCategory(null);
      return;
    }

    const selectedId =
      String(selectedSubCategoryId);

    const currentSubCategory =
      subCategories.find(
        (subCategory) =>
          getSubCategoryId(
            subCategory,
          ) === selectedId,
      ) || null;

    setSelectedSubCategory(
      currentSubCategory,
    );
  }, [
    selectedSubCategoryId,
    subCategories,
    getSubCategoryId,
  ]);

  /*
   * =========================================================
   * CHARGER LES TAGS DE LA SOUS-CATÉGORIE
   * =========================================================
   */

  useEffect(() => {
    setTagSearch("");

    loadTags(selectedSubCategoryId);
  }, [
    selectedSubCategoryId,
    loadTags,
  ]);

  /*
   * =========================================================
   * RECHERCHE
   * =========================================================
   */

  const filteredTags =
    tags.filter((tag) =>
      (tag.nom || "")
        .toLowerCase()
        .includes(
          tagSearch
            .trim()
            .toLowerCase(),
        ),
    );

  /*
   * =========================================================
   * SÉLECTION SOUS-CATÉGORIE
   * =========================================================
   */

  const handleSelectSubCategory =
    (subCategory) => {
      const id =
        getSubCategoryId(
          subCategory,
        );

      console.log(
        "SOUS-CATÉGORIE CLIQUÉE :",
        subCategory,
      );

      console.log(
        "ID SOUS-CATÉGORIE UUID :",
        id,
      );

      if (!id) {
        setError(
          "Cette sous-catégorie ne possède pas d'identifiant valide.",
        );

        return;
      }

      setSelectedSubCategoryId(id);
      setSelectedSubCategory(
        subCategory,
      );
      setError("");
    };

  /*
   * =========================================================
   * CRÉER UN TAG
   * =========================================================
   */

  const handleCreateTags =
    async (data) => {
      const subCategoryId =
        selectedSubCategoryId
          ? String(selectedSubCategoryId)
          : "";

      if (!subCategoryId) {
        setError(
          "Sélectionnez une sous-catégorie avant d'ajouter des tags.",
        );

        return;
      }

      try {
        setSaving(true);
        setError("");

        await createAdminTag({
          nom: data.nom,
          Id_subCategories:
            subCategoryId,
        });

        /*
         * Recharge les tags.
         * loadTags met également à jour
         * tagsCount de la sous-catégorie.
         */
        await loadTags(
          subCategoryId,
        );

        await loadSubCategories();

        /*
         * On recharge une dernière fois les tags
         * pour garantir que le compteur correspond
         * aux données réellement présentes.
         */
        await loadTags(
          subCategoryId,
        );
      } catch (err) {
        console.error(
          "Erreur création tags :",
          err,
        );

        setError(
          err?.response?.data?.message ||
          err?.message ||
          "Impossible de créer les tags.",
        );

        throw err;
      } finally {
        setSaving(false);
      }
    };

  /*
   * =========================================================
   * SUPPRIMER UN TAG
   * =========================================================
   */

  const handleDeleteTag =
    async (tag) => {
      const confirmed =
        window.confirm(
          `Voulez-vous vraiment supprimer le tag « ${tag.nom || "sans nom"
          } » ?`,
        );

      if (!confirmed) return;

      try {
        setDeletingTagId(
          tag.Id_tags,
        );

        setError("");

        await deleteAdminTag(
          tag.Id_tags,
        );

        const remainingTags =
          tags.filter(
            (item) =>
              item.Id_tags !==
              tag.Id_tags,
          );

        setTags(remainingTags);

        /*
         * Mise à jour immédiate du compteur
         * de la sous-catégorie.
         */

        setSubCategories(
          (current) =>
            current.map(
              (subCategory) => {
                const subCategoryId =
                  getSubCategoryId(
                    subCategory,
                  );

                if (
                  subCategoryId ===
                  String(
                    selectedSubCategoryId,
                  )
                ) {
                  return {
                    ...subCategory,
                    tagsCount:
                      remainingTags.length,
                  };
                }

                return subCategory;
              },
            ),
        );

        await loadSubCategories();

        /*
         * Recharge les tags et recalcule
         * définitivement le compteur.
         */

        await loadTags(
          selectedSubCategoryId,
        );
      } catch (err) {
        console.error(
          "Erreur suppression tag :",
          err,
        );

        setError(
          err?.response?.data?.message ||
          "Impossible de supprimer ce tag.",
        );
      } finally {
        setDeletingTagId(null);
      }
    };

  /*
   * =========================================================
   * NOM CATÉGORIE
   * =========================================================
   */

  const getCategoryName = (
    subCategory,
  ) => {
    return (
      subCategory?.category?.nom ||
      subCategory?.Category?.nom ||
      "—"
    );
  };

  /*
   * Recherche de sous-catégorie par nom ou catégorie,
   * sans tenir compte des accents.
   */

  const normalizeSearch = (value) =>
    (value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();

  const filteredSubCategories =
    subCategories.filter(
      (subCategory) => {
        const query =
          normalizeSearch(
            subCategorySearch,
          );

        if (!query) return true;

        return (
          normalizeSearch(
            subCategory.nom,
          ).includes(query) ||
          normalizeSearch(
            getCategoryName(
              subCategory,
            ),
          ).includes(query)
        );
      },
    );

  return (
    <div
      className="
        relative
        min-w-0
        overflow-hidden
        rounded-2xl
        border-2
        border-text
        bg-white
        lg:fixed
        lg:left-65
        lg:right-0
        lg:top-16
        lg:bottom-0
        lg:rounded-none
        lg:border-0
      "
    >
      {error && (
        <div
          role="alert"
          className="
            absolute
            left-4
            right-4
            top-4
            z-50
            rounded-xl
            border-2
            border-text
            bg-rose-100
            px-4
            py-3
            shadow-[3px_3px_0_rgba(14,11,31,0.8)]
          "
        >
          <p className="text-sm font-semibold text-text">
            {error}
          </p>
        </div>
      )}

      <div
        className="
          grid
          w-full
          lg:h-full
          min-w-0
          grid-cols-1
          bg-white
          lg:grid-cols-[230px_minmax(0,1fr)_320px]
        "
      >
        {/* SOUS-CATÉGORIES */}

        <aside
          className="
            min-h-0
            border-b-2
            border-text
            bg-background
            lg:border-b-0
            lg:border-r-2
          "
        >
          <div className="border-b-2 border-text px-5 py-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
              Organisation
            </p>

            <h2 className="mt-1 font-display text-lg font-bold text-text">
              Sous-catégories
            </h2>
          </div>

          <div
            className="
              max-h-72
              overflow-y-auto
              p-3
              lg:h-[calc(100%-73px)]
              lg:max-h-none
            "
          >
            <div className="sticky -top-3 z-10 -mx-3 -mt-3 mb-3 border-b-2 border-text bg-background p-3">
              <input
                type="search"
                value={subCategorySearch}
                onChange={(event) =>
                  setSubCategorySearch(
                    event.target.value,
                  )
                }
                placeholder="Rechercher..."
                aria-label="Rechercher une sous-catégorie"
                className="
                  h-10
                  w-full
                  rounded-xl
                  border-2
                  border-text
                  bg-white
                  px-3
                  text-sm
                  font-medium
                  text-text
                  outline-none
                  placeholder:text-muted
                  focus:ring-2
                  focus:ring-text
                "
              />
            </div>

            {subCategoriesLoading ? (
              <div className="px-3 py-8 text-center text-sm text-muted">
                Chargement...
              </div>
            ) : subCategories.length === 0 ? (
              <div className="px-3 py-8 text-center text-sm text-muted">
                Aucune sous-catégorie.
              </div>
            ) : filteredSubCategories.length === 0 ? (
              <div className="px-3 py-8 text-center text-sm text-muted">
                Aucun résultat.
              </div>
            ) : (
              <div className="space-y-1.5">
                {filteredSubCategories.map(
                  (
                    subCategory,
                    index,
                  ) => {
                    const id =
                      getSubCategoryId(
                        subCategory,
                      );

                    const isSelected =
                      String(
                        selectedSubCategoryId ||
                        "",
                      ) ===
                      String(id || "");

                    const tagsCount =
                      getTagsCount(
                        subCategory,
                      );

                    return (
                      <button
                        key={
                          id ||
                          `subcategory-${index}`
                        }
                        type="button"
                        onClick={() =>
                          handleSelectSubCategory(
                            subCategory,
                          )
                        }
                        className={`
                          w-full
                          rounded-xl
                          border-2
                          px-3
                          py-3
                          text-left
                          transition
                          ${isSelected
                            ? "border-text bg-jaune shadow-[2px_2px_0_rgba(14,11,31,0.8)]"
                            : "border-transparent bg-white hover:border-text"
                          }
                        `}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="min-w-0 truncate text-sm font-bold text-text">
                            {subCategory.nom ||
                              "Sans nom"}
                          </span>

                          <span className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-md border-2 border-text bg-white px-1.5 text-[11px] font-bold text-text">
                            {tagsCount}
                          </span>
                        </div>

                        <p className="mt-1 truncate text-[11px] text-muted">
                          {getCategoryName(
                            subCategory,
                          )}
                        </p>
                      </button>
                    );
                  },
                )}
              </div>
            )}
          </div>
        </aside>

        {/* TAGS */}

        <main
          className="
            min-h-0
            min-w-0
            border-b-2
            border-text
            lg:border-b-0
            lg:border-r-2
          "
        >
          <div
            className="
              flex
              min-h-18.25
              flex-wrap
              items-center
              justify-between
              gap-3
              border-b-2
              border-text
              px-4
              py-3
              sm:flex-nowrap
              sm:gap-4
              sm:px-6
            "
          >
            <div className="min-w-0 max-w-full flex-1 sm:flex-none sm:shrink">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                Tags associés
              </p>

              <h2 className="mt-1 truncate font-display text-xl font-bold text-text">
                {selectedSubCategory?.nom ||
                  "Sélectionnez une sous-catégorie"}
              </h2>
            </div>

            {selectedSubCategory && (
              <div className="flex w-full min-w-0 items-center justify-end gap-3 sm:w-auto sm:flex-1">
                <div className="relative min-w-0 w-full sm:max-w-90">
                  <input
                    type="search"
                    value={tagSearch}
                    onChange={(event) =>
                      setTagSearch(
                        event.target.value,
                      )
                    }
                    placeholder="Rechercher un tag..."
                    aria-label="Rechercher un tag"
                    className="
                      h-10
                      w-full
                      rounded-xl
                      border-2
                      border-text
                      bg-white
                      px-3
                      pr-10
                      text-sm
                      font-medium
                      text-text
                      outline-none
                      placeholder:text-muted
                      focus:ring-2
                      focus:ring-text
                    "
                  />

                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold text-muted">
                    ⌕
                  </span>
                </div>

                <span className="shrink-0 rounded-lg border-2 border-text bg-background px-3 py-1.5 text-xs font-bold text-text">
                  {filteredTags.length}{" "}
                  {filteredTags.length > 1
                    ? "tags"
                    : "tag"}
                </span>
              </div>
            )}
          </div>

          <div
            className="
              lg:h-[calc(100%-73px)]
              overflow-y-auto
              p-6
            "
          >
            {!selectedSubCategoryId ? (
              <div className="flex h-full min-h-97.5 items-center justify-center text-center">
                <div>
                  <p className="font-semibold text-text">
                    Sélectionnez une
                    sous-catégorie
                  </p>

                  <p className="mt-1 text-sm text-muted">
                    Ses tags apparaîtront ici.
                  </p>
                </div>
              </div>
            ) : (
              <TagTable
                tags={filteredTags}
                loading={tagsLoading}
                onDelete={handleDeleteTag}
                deletingTagId={
                  deletingTagId
                }
              />
            )}
          </div>
        </main>

        {/* AJOUT */}

        <section
          className="
            min-h-0
            min-w-0
            bg-background
          "
        >
          <TagEditModal
            subCategory={
              selectedSubCategory
            }
            isOpen={Boolean(
              selectedSubCategoryId,
            )}
            onSave={handleCreateTags}
            loading={saving}
            tagsCount={tags.length}
          />
        </section>
      </div>
    </div>
  );
}

export default AdminTags;