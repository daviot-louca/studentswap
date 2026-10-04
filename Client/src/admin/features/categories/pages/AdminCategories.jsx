import {
  useCallback,
  useEffect,
  useState,
} from "react";

import AdminPageHeader from "../../../shared/components/AdminPageHeader";
import AdminSearchBar from "../../../shared/components/AdminSearchBar";
import AdminPagination from "../../../shared/components/AdminPagination";
import AdminConfirmModal from "../../../shared/components/AdminConfirmModal";

import CategoryTable from "../components/CategoryTable";
import CategoryEditModal from "../components/CategoryEditModal";

import {
  getAdminCategories,
  getAdminCategory,
  createAdminCategory,
  updateAdminCategory,
  deleteAdminCategory,
} from "../api/categories.api";

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });

  const [selectedCategory, setSelectedCategory] =
    useState(null);

  const [editOpen, setEditOpen] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [isCreateMode, setIsCreateMode] = useState(false);

  const [deleteCategory, setDeleteCategory] =
    useState(null);

  const [deleteLoading, setDeleteLoading] =
    useState(false);

  const loadCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminCategories({
        page,
        limit: 20,
        search: search.trim() || undefined,
      });

      setCategories(data?.categories || []);

      setPagination(
        data?.pagination || {
          page,
          totalPages: 1,
          total: 0,
        },
      );
    } catch (err) {
      console.error(
        "Erreur catégories admin :",
        err,
      );

      setError(
        err?.response?.data?.message ||
          "Impossible de récupérer les catégories.",
      );

      setCategories([]);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    loadCategories();
  }, [loadCategories]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleCreate = () => {
    setSelectedCategory(null);
    setIsCreateMode(true);
    setEditOpen(true);
  };

  const handleOpenEdit = async (category) => {
    try {
      setError("");

      const data = await getAdminCategory(
        category.Id_categories,
      );

      const fullCategory =
        data?.category || data;

      setSelectedCategory(fullCategory);
      setIsCreateMode(false);
      setEditOpen(true);
    } catch (err) {
      console.error(
        "Erreur détail catégorie :",
        err,
      );

      setError(
        err?.response?.data?.message ||
          "Impossible de récupérer les informations de cette catégorie.",
      );
    }
  };

  const handleCloseEdit = () => {
    if (editLoading) return;

    setEditOpen(false);
    setSelectedCategory(null);
    setIsCreateMode(false);
  };

  const handleSaveCategory = async (
    idOrData,
    formData,
  ) => {
    try {
      setEditLoading(true);
      setError("");

      if (isCreateMode) {
        const data =
          await createAdminCategory(idOrData);

        const createdCategory =
          data?.category || data;

        setCategories((current) => [
          createdCategory,
          ...current,
        ]);

        setEditOpen(false);
        setSelectedCategory(null);
        setIsCreateMode(false);

        await loadCategories();

        return;
      }

      const data =
        await updateAdminCategory(
          idOrData,
          formData,
        );

      const updatedCategory =
        data?.category || data;

      setCategories((current) =>
        current.map((category) =>
          category.Id_categories === idOrData
            ? {
                ...category,
                ...updatedCategory,
              }
            : category,
        ),
      );

      setEditOpen(false);
      setSelectedCategory(null);
      setIsCreateMode(false);

      await loadCategories();
    } catch (err) {
      console.error(
        "Erreur sauvegarde catégorie :",
        err,
      );

      throw err;
    } finally {
      setEditLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteCategory) return;

    try {
      setDeleteLoading(true);
      setError("");

      await deleteAdminCategory(
        deleteCategory.Id_categories,
      );

      setDeleteCategory(null);

      if (
        categories.length === 1 &&
        page > 1
      ) {
        setPage(
          (currentPage) =>
            currentPage - 1,
        );
      } else {
        await loadCategories();
      }
    } catch (err) {
      console.error(
        "Erreur suppression catégorie :",
        err,
      );

      setError(
        err?.response?.data?.message ||
          "Impossible de supprimer cette catégorie.",
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="Catégories"
        description="Gérez les catégories utilisées pour organiser les articles."
        action={handleCreate}
        actionLabel="Ajouter une catégorie"
      />

      <div className="mb-5">
        <AdminSearchBar
          value={search}
          onChange={handleSearchChange}
          placeholder="Rechercher une catégorie..."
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

      <CategoryTable
        categories={categories}
        loading={loading}
        onRowClick={handleOpenEdit}
        onDelete={setDeleteCategory}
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

      <CategoryEditModal
        key={
          isCreateMode
            ? "create-category"
            : selectedCategory?.Id_categories ||
              "no-category"
        }
        category={selectedCategory}
        isOpen={editOpen}
        onClose={handleCloseEdit}
        onSave={handleSaveCategory}
        loading={editLoading}
        mode={
          isCreateMode
            ? "create"
            : "edit"
        }
      />

      <AdminConfirmModal
        isOpen={Boolean(deleteCategory)}
        title="Supprimer la catégorie"
        message={
          deleteCategory
            ? `Voulez-vous vraiment supprimer la catégorie « ${
                deleteCategory.nom ||
                "sans nom"
              } » ? Cette action est irréversible.`
            : ""
        }
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!deleteLoading) {
            setDeleteCategory(null);
          }
        }}
        loading={deleteLoading}
        danger
      />
    </div>
  );
}

export default AdminCategories;