import AdminTable from "../../../shared/components/AdminTable";

function ArticleTable({
  articles = [],
  loading = false,
  onRowClick,
  onDelete,
}) {
  const columns = [
    {
      key: "titre",
      label: "Article",
      render: (article) => (
        <div className="min-w-0">
          <p className="truncate font-semibold text-text">
            {article.titre || "Sans titre"}
          </p>

          {article.description && (
            <p className="mt-1 max-w-xs truncate text-xs text-muted">
              {article.description}
            </p>
          )}
        </div>
      ),
    },

    {
      key: "user",
      label: "Utilisateur",
      render: (article) => {
        const user = article.user;

        const fullName = [user?.prenom, user?.nom]
          .filter(Boolean)
          .join(" ");

        return (
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-text">
              {fullName || user?.pseudo || "—"}
            </p>

            {user?.pseudo && fullName && (
              <p className="truncate text-xs text-muted">
                @{user.pseudo}
              </p>
            )}
          </div>
        );
      },
    },

    {
      key: "subCategory",
      label: "Catégorie",
      render: (article) => (
        <span className="text-sm text-text">
          {article.subCategory?.nom || "—"}
        </span>
      ),
    },

    {
      key: "etat",
      label: "État",
      render: (article) => (
        <span className="inline-flex rounded-lg border-2 border-text bg-background px-2 py-1 text-xs font-bold text-text">
          {article.etat?.nom || "—"}
        </span>
      ),
    },

    {
      key: "typeAnnonce",
      label: "Type",
      render: (article) => (
        <span className="text-sm text-text">
          {article.typeAnnonce?.nom ||
            article.typeAnnonce?.libelle ||
            "—"}
        </span>
      ),
    },

    {
      key: "created_at",
      label: "Créé le",
      render: (article) => {
        if (!article.created_at) {
          return (
            <span className="text-sm text-muted">
              —
            </span>
          );
        }

        return (
          <span className="whitespace-nowrap text-sm text-text">
            {new Date(article.created_at).toLocaleDateString("fr-FR")}
          </span>
        );
      },
    },

    {
      key: "actions",
      label: "Actions",
      render: (article) => (
        <div
          className="flex items-center gap-2"
          onClick={(event) => event.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => onRowClick?.(article)}
            className="rounded-lg border-2 border-text bg-jaune px-3 py-2 text-xs font-bold text-text transition hover:-translate-y-0.5 active:translate-y-0"
          >
            Modifier
          </button>

          <button
            type="button"
            onClick={() => onDelete?.(article)}
            className="rounded-lg border-2 border-text bg-rose-100 px-3 py-2 text-xs font-bold text-text transition hover:-translate-y-0.5 active:translate-y-0"
          >
            Supprimer
          </button>
        </div>
      ),
    },
  ];

  return (
    <AdminTable
      columns={columns}
      data={articles}
      loading={loading}
      emptyMessage="Aucun article trouvé."
      rowKey={(article) => article.Id_articles}
      onRowClick={onRowClick}
    />
  );
}

export default ArticleTable;