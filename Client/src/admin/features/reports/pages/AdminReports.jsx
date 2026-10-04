import {
    useCallback,
    useEffect,
    useState,
  } from "react";
  
  import AdminPageHeader from "../../../shared/components/AdminPageHeader";
  import AdminSearchBar from "../../../shared/components/AdminSearchBar";
  import AdminPagination from "../../../shared/components/AdminPagination";
  import AdminConfirmModal from "../../../shared/components/AdminConfirmModal";
  
  import ReportTable from "../components/ReportTable";
  import ReportEditModal from "../components/ReportEditModal";
  
  import {
    getAdminReports,
    getAdminReport,
    updateAdminReport,
    deleteAdminReport,
  } from "../api/reports.api";
  
  function AdminReports() {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
  
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
  
    const [pagination, setPagination] =
      useState({
        page: 1,
        totalPages: 1,
        total: 0,
      });
  
    const [selectedReport, setSelectedReport] =
      useState(null);
  
    const [editOpen, setEditOpen] =
      useState(false);
  
    const [editLoading, setEditLoading] =
      useState(false);
  
    const [deleteReport, setDeleteReport] =
      useState(null);
  
    const [deleteLoading, setDeleteLoading] =
      useState(false);
  
    const loadReports = useCallback(async () => {
      try {
        setLoading(true);
        setError("");
  
        const data = await getAdminReports({
          page,
          limit: 20,
          search: search.trim() || undefined,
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
          "Erreur signalements admin :",
          err,
        );
  
        setError(
          err?.response?.data?.message ||
            "Impossible de récupérer les signalements.",
        );
  
        setReports([]);
      } finally {
        setLoading(false);
      }
    }, [page, search]);
  
    /* eslint-disable react-hooks/set-state-in-effect */
    useEffect(() => {
      loadReports();
    }, [loadReports]);
    /* eslint-enable react-hooks/set-state-in-effect */
  
    const handleSearchChange = (value) => {
      setSearch(value);
      setPage(1);
    };
  
    const handleOpenEdit = async (report) => {
      try {
        setError("");
  
        const data = await getAdminReport(
          report.Id_reports,
        );
  
        setSelectedReport(
          data?.report || data,
        );
  
        setEditOpen(true);
      } catch (err) {
        console.error(
          "Erreur détail signalement :",
          err,
        );
  
        setError(
          err?.response?.data?.message ||
            "Impossible de récupérer les informations de ce signalement.",
        );
      }
    };
  
    const handleCloseEdit = () => {
      if (editLoading) return;
  
      setEditOpen(false);
      setSelectedReport(null);
    };
  
    const handleSaveReport = async (
      id,
      formData,
    ) => {
      try {
        setEditLoading(true);
        setError("");
  
        const data = await updateAdminReport(
          id,
          formData,
        );
  
        const updatedReport =
          data?.report || data;
  
        setReports((currentReports) =>
          currentReports.map((report) =>
            report.Id_reports === id
              ? {
                  ...report,
                  ...updatedReport,
                }
              : report,
          ),
        );
  
        setEditOpen(false);
        setSelectedReport(null);
      } catch (err) {
        console.error(
          "Erreur modification signalement :",
          err,
        );
  
        throw err;
      } finally {
        setEditLoading(false);
      }
    };
  
    const handleConfirmDelete = async () => {
      if (!deleteReport) return;
  
      try {
        setDeleteLoading(true);
        setError("");
  
        await deleteAdminReport(
          deleteReport.Id_reports,
        );
  
        setDeleteReport(null);
  
        if (
          reports.length === 1 &&
          page > 1
        ) {
          setPage(
            (currentPage) =>
              currentPage - 1,
          );
        } else {
          await loadReports();
        }
      } catch (err) {
        console.error(
          "Erreur suppression signalement :",
          err,
        );
  
        setError(
          err?.response?.data?.message ||
            "Impossible de supprimer ce signalement.",
        );
      } finally {
        setDeleteLoading(false);
      }
    };
  
    return (
      <div>
        <AdminPageHeader
          title="Signalements"
          description="Gérez les signalements envoyés par les utilisateurs."
        />
  
        <div className="mb-5">
          <AdminSearchBar
            value={search}
            onChange={handleSearchChange}
            placeholder="Rechercher un signalement..."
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
  
        <ReportTable
          reports={reports}
          loading={loading}
          onRowClick={handleOpenEdit}
          onDelete={setDeleteReport}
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
  
        <ReportEditModal
          key={
            selectedReport?.Id_reports ||
            "no-report"
          }
          report={selectedReport}
          isOpen={editOpen}
          onClose={handleCloseEdit}
          onSave={handleSaveReport}
          loading={editLoading}
        />
  
        <AdminConfirmModal
          isOpen={Boolean(deleteReport)}
          title="Supprimer le signalement"
          message={
            deleteReport
              ? `Voulez-vous vraiment supprimer le signalement « ${
                  deleteReport.motif ||
                  "sans motif"
                } » ? Cette action est irréversible.`
              : ""
          }
          confirmLabel="Supprimer"
          cancelLabel="Annuler"
          onConfirm={handleConfirmDelete}
          onCancel={() => {
            if (!deleteLoading) {
              setDeleteReport(null);
            }
          }}
          loading={deleteLoading}
          danger
        />
      </div>
    );
  }
  
  export default AdminReports;