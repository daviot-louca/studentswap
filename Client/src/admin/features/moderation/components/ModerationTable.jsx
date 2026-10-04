import AdminTable from "../../../shared/components/AdminTable";

function ModerationTable({
  reports = [],
  loading = false,
  onRowClick,
}) {
  const getUserName = (user) => {
    if (!user) return "—";

    const fullName = [
      user.prenom,
      user.nom,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      fullName ||
      user.pseudo ||
      user.email ||
      "—"
    );
  };

  const statusLabels = {
    en_attente: "En attente",
    traite: "Traité",
    rejete: "Rejeté",
  };

  const statusClasses = {
    en_attente:
      "bg-yellow-100",
    traite:
      "bg-green-100",
    rejete:
      "bg-rose-100",
  };

  const columns = [
    {
      key: "motif",
      label: "Motif",
      render: (report) => (
        <div className="min-w-0">
          <p className="truncate font-semibold text-text">
            {report.motif || "Sans motif"}
          </p>

          {report.description && (
            <p className="mt-1 max-w-xs truncate text-xs text-muted">
              {report.description}
            </p>
          )}
        </div>
      ),
    },

    {
      key: "user",
      label: "Signalé par",
      render: (report) => (
        <span className="text-sm text-text">
          {getUserName(report.user)}
        </span>
      ),
    },

    {
      key: "reportedUser",
      label: "Utilisateur signalé",
      render: (report) => (
        <span className="text-sm text-text">
          {getUserName(
            report.reportedUser,
          )}
        </span>
      ),
    },

    {
      key: "article",
      label: "Article",
      render: (report) => (
        <span className="block max-w-xs truncate text-sm text-text">
          {report.article?.titre ||
            "Article supprimé"}
        </span>
      ),
    },

    {
      key: "statut",
      label: "Statut",
      render: (report) => {
        const status =
          report.statut || "en_attente";

        return (
          <span
            className={`inline-flex rounded-lg border-2 border-text px-2 py-1 text-xs font-bold text-text ${
              statusClasses[status] ||
              "bg-background"
            }`}
          >
            {statusLabels[status] ||
              status}
          </span>
        );
      },
    },

    {
      key: "created_at",
      label: "Date",
      render: (report) => {
        if (!report.created_at) {
          return (
            <span className="text-sm text-muted">
              —
            </span>
          );
        }

        return (
          <span className="whitespace-nowrap text-sm text-text">
            {new Date(
              report.created_at,
            ).toLocaleDateString(
              "fr-FR",
            )}
          </span>
        );
      },
    },

    {
      key: "actions",
      label: "Action",
      render: (report) => (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onRowClick?.(report);
          }}
          className="rounded-lg border-2 border-text bg-jaune px-3 py-2 text-xs font-bold text-text transition hover:-translate-y-0.5 active:translate-y-0"
        >
          Examiner
        </button>
      ),
    },
  ];

  return (
    <AdminTable
      columns={columns}
      data={reports}
      loading={loading}
      emptyMessage="Aucun signalement à modérer."
      rowKey={(report) =>
        report.Id_reports
      }
      onRowClick={onRowClick}
    />
  );
}

export default ModerationTable;