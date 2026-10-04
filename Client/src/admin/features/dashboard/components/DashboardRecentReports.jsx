import AdminTable from "../../../shared/components/AdminTable";

function DashboardRecentReports({ reports = [] }) {
  const columns = [
    {
      key: "motif",
      label: "Motif",
      render: (report) => report.motif || "—",
    },
    {
      key: "user",
      label: "Signalé par",
      render: (report) =>
        report.user?.pseudo ||
        report.user?.email ||
        "—",
    },
    {
      key: "reportedUser",
      label: "Utilisateur signalé",
      render: (report) =>
        report.reportedUser?.pseudo ||
        report.reportedUser?.email ||
        "—",
    },
    {
      key: "article",
      label: "Article",
      render: (report) =>
        report.article?.titre ||
        "—",
    },
    {
      key: "statut",
      label: "Statut",
      render: (report) => {
        const labels = {
          en_attente: "En attente",
          traite: "Traité",
          rejete: "Rejeté",
        };

        return labels[report.statut] || report.statut || "—";
      },
    },
    {
      key: "created_at",
      label: "Date",
      render: (report) => {
        if (!report.created_at) {
          return "—";
        }

        return new Date(report.created_at).toLocaleDateString("fr-FR", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        });
      },
    },
  ];

  return (
    <section className="mt-8">
      <div className="mb-4">
        <h2 className="font-display text-lg font-bold text-text">
          Derniers signalements
        </h2>

        <p className="mt-1 text-sm text-muted">
          Les signalements les plus récents enregistrés sur la plateforme.
        </p>
      </div>

      <AdminTable
        columns={columns}
        data={reports}
        rowKey={(report, index) =>
          report.Id_reports || report.id || index
        }
        emptyMessage="Aucun signalement récent."
      />
    </section>
  );
}

export default DashboardRecentReports;