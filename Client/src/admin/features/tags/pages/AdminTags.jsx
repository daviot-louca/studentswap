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
} from "../../subCategories/api/subCategories.api";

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

        const response =
          await getAdminSubCategories({
            page: 1,
            limit: 100,
          });

        console.log(
          "RÉPONSE SOUS-CATÉGORIES :",
          response,
        );

        const rawSubCategories =
          extractSubCategories(response);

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

        const data =
          await getAdminTags({
            page: 1,
            limit: 100,
            subCategoryId: id,
          });

        console.log(
          "TAGS POUR SOUS-CATÉGORIE",
          id,
          data,
        );

        /*
         * Supporte plusieurs formats de réponse API.
         */

        const loadedTags =
          Array.isArray(data?.tags)
            ? data.tags
            : Array.isArray(data?.rows)
              ? data.rows
              : Array.isArray(data?.data)
                ? data.data
                : [];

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

  return (
    <div
      className="
        fixed
        left-65
        right-0
        top-16
        bottom-0
        min-w-0
        overflow-hidden
        bg-white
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
          h-full
          w-full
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
              h-[calc(100%-73px)]
              overflow-y-auto
              p-3
            "
          >
            {subCategoriesLoading ? (
              <div className="px-3 py-8 text-center text-sm text-muted">
                Chargement...
              </div>
            ) : subCategories.length === 0 ? (
              <div className="px-3 py-8 text-center text-sm text-muted">
                Aucune sous-catégorie.
              </div>
            ) : (
              <div className="space-y-1.5">
                {subCategories.map(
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
              items-center
              justify-between
              gap-4
              border-b-2
              border-text
              px-6
            "
          >
            <div className="min-w-0 shrink-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">
                Tags associés
              </p>

              <h2 className="mt-1 truncate font-display text-xl font-bold text-text">
                {selectedSubCategory?.nom ||
                  "Sélectionnez une sous-catégorie"}
              </h2>
            </div>

            {selectedSubCategory && (
              <div className="flex min-w-0 flex-1 items-center justify-end gap-3">
                <div className="relative min-w-0 w-full max-w-90">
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
              h-[calc(100%-73px)]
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