import {
  useCallback,
  useEffect,
  useState,
} from "react";

import AdminPageHeader from "../../../shared/components/AdminPageHeader";
import AdminSearchBar from "../../../shared/components/AdminSearchBar";
import AdminPagination from "../../../shared/components/AdminPagination";
import AdminConfirmModal from "../../../shared/components/AdminConfirmModal";

import ModerationTable from "../components/ModerationTable";
import ModerationDetailModal from "../components/ModerationDetailModal";

import {
  getAdminModeration,
  getAdminModerationById,
  resolveAdminModeration,
  rejectAdminModeration,
  moderateAdminModeration,
  deleteReportedArticle,
} from "../api/moderation.api";

function AdminModeration() {
  const [reports, setReports] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");

  const [status, setStatus] = useState("");

  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });

  const [selectedReport, setSelectedReport] =
    useState(null);

  const [detailOpen, setDetailOpen] =
    useState(false);

  const [actionLoading, setActionLoading] =
    useState(false);

  const [articleToDelete, setArticleToDelete] =
    useState(null);

  const [deleteLoading, setDeleteLoading] =
    useState(false);

  const loadModeration =
    useCallback(async () => {
      try {
        setLoading(true);
        setError("");

        const data =
          await getAdminModeration({
            page,
            limit: 20,
            search:
              search.trim() || undefined,
            statut:
              status || undefined,
          });

        setReports(data?.reports || []);

        setPagination(
          data?.pagination || {
            page,
            totalPages: 1,
            total: 0,
          },
        );
      } catch (err) {
        console.error(
          "Erreur modération admin :",
          err,
        );

        setError(
          err?.response?.data?.message ||
          "Impossible de récupérer les signalements à modérer.",
        );

        setReports([]);
      } finally {
        setLoading(false);
      }
    }, [page, search, status]);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    loadModeration();
  }, [loadModeration]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (event) => {
    setStatus(event.target.value);
    setPage(1);
  };

  const handleOpenReport = async (report) => {
    try {
      setError("");

      const data =
        await getAdminModerationById(
          report.Id_reports,
        );

      setSelectedReport(
        data?.report || data,
      );

      setDetailOpen(true);
    } catch (err) {
      console.error(
        "Erreur détail modération :",
        err,
      );

      setError(
        err?.response?.data?.message ||
        "Impossible de récupérer le détail du signalement.",
      );
    }
  };

  const handleCloseDetail = () => {
    if (actionLoading) return;

    setDetailOpen(false);
    setSelectedReport(null);
  };

  const handleResolve = async (id) => {
    try {
      setActionLoading(true);
      setError("");

      const data =
        await resolveAdminModeration(id);

      const updatedReport =
        data?.report || data;

      setReports((current) =>
        current.map((report) =>
          report.Id_reports === id
            ? {
              ...report,
              ...updatedReport,
              statut: "traite",
            }
            : report,
        ),
      );

      setSelectedReport((current) =>
        current
          ? {
            ...current,
            ...updatedReport,
            statut: "traite",
          }
          : current,
      );

      setDetailOpen(false);
      setSelectedReport(null);
    } catch (err) {
      console.error(
        "Erreur traitement signalement :",
        err,
      );

      throw err;
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (id) => {
    try {
      setActionLoading(true);
      setError("");

      const data =
        await rejectAdminModeration(id);

      const updatedReport =
        data?.report || data;

      setReports((current) =>
        current.map((report) =>
          report.Id_reports === id
            ? {
              ...report,
              ...updatedReport,
              statut: "rejete",
            }
            : report,
        ),
      );

      setSelectedReport((current) =>
        current
          ? {
            ...current,
            ...updatedReport,
            statut: "rejete",
          }
          : current,
      );

      setDetailOpen(false);
      setSelectedReport(null);
    } catch (err) {
      console.error(
        "Erreur rejet signalement :",
        err,
      );

      throw err;
    } finally {
      setActionLoading(false);
    }
  };

  /*
   * Nouvelle fonction de modération.
   *
   * Elle reçoit la décision prise dans
   * ModerationDetailModal :
   *
   * {
   *   reportId,
   *   userId,
   *   articleId,
   *   sanction,
   *   suspensionDuration,
   *   reason
   * }
   */
  const handleModerate = async ({
    reportId,
    userId,
    articleId,
    sanction,
    suspensionDuration,
    reason,
  }) => {
    try {
      setActionLoading(true);
      setError("");

      if (!reportId) {
        throw new Error(
          "Identifiant du signalement manquant.",
        );
      }

      /*
       * Sécurité côté frontend :
       * une sanction utilisateur doit avoir
       * un utilisateur ciblé.
       */
      if (
        sanction &&
        sanction !== "none" &&
        !userId
      ) {
        throw new Error(
          "Impossible d'identifier l'utilisateur signalé.",
        );
      }

      const payload = {
        reportId,
        userId: userId || null,
        articleId: articleId || null,
        sanction: sanction || "none",
        suspensionDuration:
          sanction === "suspension"
            ? Number(suspensionDuration)
            : null,
        reason:
          reason?.trim() || null,
      };

      const data =
        await moderateAdminModeration(
          payload,
        );

      const updatedReport =
        data?.report || data;

      /*
       * Une fois la décision appliquée,
       * le signalement est considéré comme traité.
       */
      setReports((current) =>
        current.map((report) =>
          report.Id_reports === reportId
            ? {
              ...report,
              ...updatedReport,
              statut: "traite",
            }
            : report,
        ),
      );

      setSelectedReport((current) =>
        current
          ? {
            ...current,
            ...updatedReport,
            statut: "traite",
          }
          : current,
      );

      setDetailOpen(false);
      setSelectedReport(null);

      /*
       * Recharge les données afin que les compteurs,
       * statuts et éventuelles informations de
       * modération soient immédiatement à jour.
       */
      await loadModeration();
    } catch (err) {
      console.error(
        "Erreur décision de modération :",
        err,
      );

      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Impossible d'appliquer la décision de modération.";

      setError(message);

      throw err;
    } finally {
      setActionLoading(false);
    }
  };

  const handleRequestDeleteArticle = (
    articleId,
  ) => {
    setArticleToDelete(articleId);
  };

  const handleConfirmDeleteArticle =
    async () => {
      if (!articleToDelete) return;

      try {
        setDeleteLoading(true);
        setError("");

        await deleteReportedArticle(
          articleToDelete,
        );

        setArticleToDelete(null);

        setDetailOpen(false);
        setSelectedReport(null);

        await loadModeration();
      } catch (err) {
        console.error(
          "Erreur suppression article signalé :",
          err,
        );

        setError(
          err?.response?.data?.message ||
          "Impossible de supprimer l'article signalé.",
        );
      } finally {
        setDeleteLoading(false);
      }
    };

  return (
    <div>
      <AdminPageHeader
        title="Modération"
        description="Examinez les signalements et intervenez sur les contenus signalés."
      />

      <div className="mb-5 flex flex-col gap-3 lg:flex-row">
        <div className="min-w-0 flex-1">
          <AdminSearchBar
            value={search}
            onChange={handleSearchChange}
            placeholder="Rechercher un signalement..."
          />
        </div>

        <div className="shrink-0">
          <select
            value={status}
            onChange={handleStatusChange}
            className="h-full min-h-12 w-full rounded-xl border-2 border-text bg-white px-4 py-3 text-sm font-semibold text-text outline-none transition focus:ring-2 focus:ring-jaune lg:w-52"
          >
            <option value="">
              Tous les statuts
            </option>

            <option value="en_attente">
              En attente
            </option>

            <option value="traite">
              Traités
            </option>

            <option value="rejete">
              Rejetés
            </option>
          </select>
        </div>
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

      <ModerationTable
        reports={reports}
        loading={loading}
        onRowClick={handleOpenReport}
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

      <ModerationDetailModal
        key={
          selectedReport?.Id_reports ||
          "no-moderation-report"
        }
        report={selectedReport}
        isOpen={detailOpen}
        onClose={handleCloseDetail}
        onResolve={handleResolve}
        onReject={handleReject}
        onModerate={handleModerate}
        onDeleteArticle={
          handleRequestDeleteArticle
        }
        loading={actionLoading}
      />

      <AdminConfirmModal
        isOpen={Boolean(articleToDelete)}
        title="Supprimer l'article"
        message="Voulez-vous vraiment supprimer cet article ? Cette action est irréversible."
        confirmLabel="Supprimer l'article"
        cancelLabel="Annuler"
        onConfirm={
          handleConfirmDeleteArticle
        }
        onCancel={() => {
          if (!deleteLoading) {
            setArticleToDelete(null);
          }
        }}
        loading={deleteLoading}
        danger
      />
    </div>
  );
}

export default AdminModeration;