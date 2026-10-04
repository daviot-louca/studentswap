import { useCallback, useEffect, useState } from "react";

import AdminPageHeader from "../../../shared/components/AdminPageHeader";
import AdminSearchBar from "../../../shared/components/AdminSearchBar";
import AdminPagination from "../../../shared/components/AdminPagination";
import AdminConfirmModal from "../../../shared/components/AdminConfirmModal";

import ArticleTable from "../components/ArticleTable";
import ArticleEditModal from "../components/ArticleEditModal";

import {
  getAdminArticles,
  getAdminArticle,
  updateAdminArticle,
  deleteAdminArticle,
} from "../api/articles.api";

function AdminArticles() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });

  const [selectedArticle, setSelectedArticle] =
    useState(null);

  const [editOpen, setEditOpen] = useState(false);
  const [editLoading, setEditLoading] = useState(false);

  const [deleteArticle, setDeleteArticle] =
    useState(null);

  const [deleteLoading, setDeleteLoading] =
    useState(false);

  const loadArticles = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminArticles({
        page,
        limit: 20,
        search: search.trim() || undefined,
      });

      setArticles(data?.articles || []);

      setPagination(
        data?.pagination || {
          page,
          totalPages: 1,
          total: 0,
        },
      );
    } catch (err) {
      console.error(
        "Erreur articles admin :",
        err,
      );

      setError(
        err?.response?.data?.message ||
          "Impossible de récupérer les articles.",
      );

      setArticles([]);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    loadArticles();
  }, [loadArticles]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleOpenEdit = async (article) => {
    try {
      setError("");

      const data = await getAdminArticle(
        article.Id_articles,
      );

      setSelectedArticle(data?.article || data);
      setEditOpen(true);
    } catch (err) {
      console.error(
        "Erreur détail article :",
        err,
      );

      setError(
        err?.response?.data?.message ||
          "Impossible de récupérer les informations de cet article.",
      );
    }
  };

  const handleCloseEdit = () => {
    if (editLoading) return;

    setEditOpen(false);
    setSelectedArticle(null);
  };

  const handleSaveArticle = async (
    id,
    formData,
  ) => {
    try {
      setEditLoading(true);
      setError("");

      const data = await updateAdminArticle(
        id,
        formData,
      );

      const updatedArticle =
        data?.article || data;

      setArticles((currentArticles) =>
        currentArticles.map((article) =>
          article.Id_articles === id
            ? {
                ...article,
                ...updatedArticle,
              }
            : article,
        ),
      );

      setEditOpen(false);
      setSelectedArticle(null);
    } catch (err) {
      console.error(
        "Erreur modification article :",
        err,
      );

      throw err;
    } finally {
      setEditLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteArticle) return;

    try {
      setDeleteLoading(true);
      setError("");

      await deleteAdminArticle(
        deleteArticle.Id_articles,
      );

      setDeleteArticle(null);

      if (articles.length === 1 && page > 1) {
        setPage(
          (currentPage) => currentPage - 1,
        );
      } else {
        await loadArticles();
      }
    } catch (err) {
      console.error(
        "Erreur suppression article :",
        err,
      );

      setError(
        err?.response?.data?.message ||
          "Impossible de supprimer cet article.",
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="Articles"
        description="Gérez les articles publiés sur StudentSwap."
      />

      <div className="mb-5">
        <AdminSearchBar
          value={search}
          onChange={handleSearchChange}
          placeholder="Rechercher un article..."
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

      <ArticleTable
        articles={articles}
        loading={loading}
        onRowClick={handleOpenEdit}
        onDelete={setDeleteArticle}
      />

      {!loading &&
        pagination.totalPages > 1 && (
          <div className="mt-6">
            <AdminPagination
              page={pagination.page || page}
              totalPages={pagination.totalPages}
              onPageChange={setPage}
            />
          </div>
        )}

      <ArticleEditModal
        key={
          selectedArticle?.Id_articles ||
          "no-article"
        }
        article={selectedArticle}
        isOpen={editOpen}
        onClose={handleCloseEdit}
        onSave={handleSaveArticle}
        loading={editLoading}
      />

      <AdminConfirmModal
        isOpen={Boolean(deleteArticle)}
        title="Supprimer l'article"
        message={
          deleteArticle
            ? `Voulez-vous vraiment supprimer « ${
                deleteArticle.titre ||
                "cet article"
              } » ? Cette action est irréversible.`
            : ""
        }
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!deleteLoading) {
            setDeleteArticle(null);
          }
        }}
        loading={deleteLoading}
        danger
      />
    </div>
  );
}

export default AdminArticles;