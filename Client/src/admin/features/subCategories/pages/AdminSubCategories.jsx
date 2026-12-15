import {
  useCallback,
  useEffect,
  useState,
} from "react";

import AdminPageHeader from "../../../shared/components/AdminPageHeader";
import AdminSearchBar from "../../../shared/components/AdminSearchBar";
import AdminPagination from "../../../shared/components/AdminPagination";
import AdminConfirmModal from "../../../shared/components/AdminConfirmModal";

import SubCategoryTable from "../components/SubCategoryTable";
import SubCategoryEditModal from "../components/SubCategoryEditModal";

import {
  getAdminSubCategories,
  getAdminSubCategory,
  createAdminSubCategory,
  updateAdminSubCategory,
  deleteAdminSubCategory,
} from "../api/subcategories.api.js";

import {
  getAdminCategories,
} from "../../categories/api/categories.api";

import {
  getAdminTags,
} from "../../tags/api/tags.api";

function AdminSubCategories() {
  const [subCategories, setSubCategories] =
    useState([]);

  const [categories, setCategories] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [categoriesLoading, setCategoriesLoading] =
    useState(true);

  const [error, setError] = useState("");

  const [search, setSearch] =
    useState("");

  const [page, setPage] = useState(1);

  const [pagination, setPagination] =
    useState({
      page: 1,
      totalPages: 1,
      total: 0,
    });

  const [selectedSubCategory, setSelectedSubCategory] =
    useState(null);

  const [editOpen, setEditOpen] =
    useState(false);

  const [editLoading, setEditLoading] =
    useState(false);

  const [isCreateMode, setIsCreateMode] =
    useState(false);

  const [deleteSubCategory, setDeleteSubCategory] =
    useState(null);

  const [deleteLoading, setDeleteLoading] =
    useState(false);

  /*
   * Les IDs des sous-catégories sont des UUID.
   * On ne fait donc surtout PAS de Number().
   */
  const getSubCategoryId = useCallback(
    (subCategory) => {
      if (!subCategory) {
        return null;
      }

      const id =
        subCategory.Id_subCategories ??
        subCategory.id_subCategories ??
        subCategory.id ??
        subCategory.id_subcategory ??
        subCategory.subCategoryId;

      if (
        id === null ||
        id === undefined ||
        String(id).trim() === ""
      ) {
        return null;
      }

      return String(id);
    },
    [],
  );

  /*
   * Permet de récupérer le nombre de tags
   * peu importe le format renvoyé par le backend.
   */
  const getTagsCount = useCallback(
    (data) => {
      if (
        data?.tagsCount !== undefined &&
        data?.tagsCount !== null
      ) {
        return Number(data.tagsCount) || 0;
      }

      if (
        data?.tags_count !== undefined &&
        data?.tags_count !== null
      ) {
        return Number(data.tags_count) || 0;
      }

      if (Array.isArray(data?.tags)) {
        return data.tags.length;
      }

      if (Array.isArray(data?.Tags)) {
        return data.Tags.length;
      }

      return 0;
    },
    [],
  );

  const loadCategories =
    useCallback(async () => {
      try {
        setCategoriesLoading(true);

        const data =
          await getAdminCategories({
            page: 1,
            limit: 100,
          });

        setCategories(
          Array.isArray(data?.categories)
            ? data.categories
            : [],
        );
      } catch (err) {
        console.error(
          "Erreur catégories :",
          err,
        );

        setError(
          err?.response?.data?.message ||
            "Impossible de récupérer les catégories.",
        );

        setCategories([]);
      } finally {
        setCategoriesLoading(false);
      }
    }, []);

  /*
   * Charge les sous-catégories puis récupère
   * le nombre de tags de chacune.
   */
  const loadSubCategories =
    useCallback(async () => {
      try {
        setLoading(true);
        setError("");

        const data =
          await getAdminSubCategories({
            page,
            limit: 20,
            search:
              search.trim() || undefined,
          });

        const rawSubCategories =
          Array.isArray(
            data?.subCategories,
          )
            ? data.subCategories
            : Array.isArray(
                  data?.subcategories,
                )
              ? data.subcategories
              : [];

        /*
         * On récupère les tags de toutes les
         * sous-catégories en parallèle.
         */
        const subCategoriesWithCounts =
          await Promise.all(
            rawSubCategories.map(
              async (subCategory) => {
                /*
                 * Si le backend fournit déjà
                 * tagsCount, on l'utilise directement.
                 */
                const hasTagsCount =
                  subCategory?.tagsCount !==
                    undefined ||
                  subCategory?.tags_count !==
                    undefined;

                if (hasTagsCount) {
                  return {
                    ...subCategory,
                    tagsCount:
                      getTagsCount(
                        subCategory,
                      ),
                  };
                }

                /*
                 * Si les tags sont déjà présents
                 * dans la réponse.
                 */
                if (
                  Array.isArray(
                    subCategory?.tags,
                  )
                ) {
                  return {
                    ...subCategory,
                    tagsCount:
                      subCategory.tags.length,
                  };
                }

                if (
                  Array.isArray(
                    subCategory?.Tags,
                  )
                ) {
                  return {
                    ...subCategory,
                    tagsCount:
                      subCategory.Tags.length,
                  };
                }

                const subCategoryId =
                  getSubCategoryId(
                    subCategory,
                  );

                if (!subCategoryId) {
                  return {
                    ...subCategory,
                    tagsCount: 0,
                  };
                }

                try {
                  const tagsData =
                    await getAdminTags({
                      page: 1,
                      limit: 100,
                      subCategoryId:
                        subCategoryId,
                    });

                  /*
                   * L'API peut renvoyer :
                   * { tags: [] }
                   * { rows: [] }
                   * { data: [] }
                   */
                  const tags =
                    Array.isArray(
                      tagsData?.tags,
                    )
                      ? tagsData.tags
                      : Array.isArray(
                            tagsData?.rows,
                          )
                        ? tagsData.rows
                        : Array.isArray(
                              tagsData?.data,
                            )
                          ? tagsData.data
                          : [];

                  return {
                    ...subCategory,
                    tagsCount:
                      tags.length,
                  };
                } catch (tagError) {
                  console.error(
                    `Erreur récupération tags pour la sous-catégorie ${subCategoryId} :`,
                    tagError,
                  );

                  return {
                    ...subCategory,
                    tagsCount: 0,
                  };
                }
              },
            ),
          );

        setSubCategories(
          subCategoriesWithCounts,
        );

        setPagination(
          data?.pagination || {
            page,
            totalPages: 1,
            total: 0,
          },
        );
      } catch (err) {
        console.error(
          "Erreur sous-catégories admin :",
          err,
        );

        setError(
          err?.response?.data?.message ||
            "Impossible de récupérer les sous-catégories.",
        );

        setSubCategories([]);
      } finally {
        setLoading(false);
      }
    }, [
      getSubCategoryId,
      getTagsCount,
      page,
      search,
    ]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadSubCategories();
  }, [loadSubCategories]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadCategories();
  }, [loadCategories]);

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleCreate = () => {
    setSelectedSubCategory(null);
    setIsCreateMode(true);
    setEditOpen(true);
  };

  const handleOpenEdit = async (
    subCategory,
  ) => {
    try {
      setError("");

      const data =
        await getAdminSubCategory(
          subCategory.Id_subCategories,
        );

      const fullSubCategory =
        data?.subCategory ||
        data?.subcategory ||
        data;

      /*
       * On conserve le tagsCount déjà calculé
       * dans la liste si le détail ne le contient pas.
       */
      setSelectedSubCategory({
        ...fullSubCategory,
        tagsCount:
          getTagsCount(
            fullSubCategory,
          ) ||
          getTagsCount(
            subCategory,
          ),
      });

      setIsCreateMode(false);
      setEditOpen(true);
    } catch (err) {
      console.error(
        "Erreur détail sous-catégorie :",
        err,
      );

      setError(
        err?.response?.data?.message ||
          "Impossible de récupérer les informations de cette sous-catégorie.",
      );
    }
  };

  const handleCloseEdit = () => {
    if (editLoading) {
      return;
    }

    setEditOpen(false);
    setSelectedSubCategory(null);
    setIsCreateMode(false);
  };

  const handleSaveSubCategory = async (
    idOrData,
    formData,
  ) => {
    try {
      setEditLoading(true);
      setError("");

      if (isCreateMode) {
        await createAdminSubCategory(
          idOrData,
        );

        setEditOpen(false);
        setSelectedSubCategory(null);
        setIsCreateMode(false);

        await loadSubCategories();

        return;
      }

      await updateAdminSubCategory(
        idOrData,
        formData,
      );

      setEditOpen(false);
      setSelectedSubCategory(null);
      setIsCreateMode(false);

      await loadSubCategories();
    } catch (err) {
      console.error(
        "Erreur sauvegarde sous-catégorie :",
        err,
      );

      throw err;
    } finally {
      setEditLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteSubCategory) {
      return;
    }

    try {
      setDeleteLoading(true);
      setError("");

      await deleteAdminSubCategory(
        deleteSubCategory.Id_subCategories,
      );

      setDeleteSubCategory(null);

      if (
        subCategories.length === 1 &&
        page > 1
      ) {
        setPage(
          (currentPage) =>
            currentPage - 1,
        );
      } else {
        await loadSubCategories();
      }
    } catch (err) {
      console.error(
        "Erreur suppression sous-catégorie :",
        err,
      );

      setError(
        err?.response?.data?.message ||
          "Impossible de supprimer cette sous-catégorie.",
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="Sous-catégories"
        description="Gérez les sous-catégories utilisées pour organiser les articles."
        action={handleCreate}
        actionLabel="Ajouter une sous-catégorie"
      />

      <div className="mb-5">
        <AdminSearchBar
          value={search}
          onChange={handleSearchChange}
          placeholder="Rechercher une sous-catégorie..."
        />
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-2xl border-2 border-text bg-rose-100 p-4 shadow-[4px_4px_0_rgba(14,11,31,0.8)]"
        >
          <p className="text-sm font-semibold text-text">
            {error}
          </p>
        </div>
      )}

      <SubCategoryTable
        subCategories={subCategories}
        loading={loading}
        onRowClick={handleOpenEdit}
        onDelete={setDeleteSubCategory}
      />

      {!loading &&
        pagination.totalPages > 1 && (
          <div className="mt-6">
            <AdminPagination
              page={
                pagination.page || page
              }
              totalPages={
                pagination.totalPages
              }
              onPageChange={setPage}
            />
          </div>
        )}

      <SubCategoryEditModal
        key={
          isCreateMode
            ? "create-subcategory"
            : selectedSubCategory?.Id_subCategories ||
              "no-subcategory"
        }
        subCategory={
          selectedSubCategory
        }
        categories={categories}
        isOpen={editOpen}
        onClose={handleCloseEdit}
        onSave={handleSaveSubCategory}
        loading={
          editLoading ||
          categoriesLoading
        }
        mode={
          isCreateMode
            ? "create"
            : "edit"
        }
      />

      <AdminConfirmModal
        isOpen={Boolean(
          deleteSubCategory,
        )}
        title="Supprimer la sous-catégorie"
        message={
          deleteSubCategory
            ? `Voulez-vous vraiment supprimer la sous-catégorie « ${
                deleteSubCategory.nom ||
                "sans nom"
              } » ? Cette action est irréversible.`
            : ""
        }
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!deleteLoading) {
            setDeleteSubCategory(null);
          }
        }}
        loading={deleteLoading}
        danger
      />
    </div>
  );
}

export default AdminSubCategories;