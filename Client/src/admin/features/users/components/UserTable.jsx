import AdminTable from "../../../shared/components/AdminTable";

function UserTable({
  users = [],
  loading = false,
  onRowClick,
  onDelete,
}) {
  const columns = [
    {
      key: "user",
      label: "Utilisateur",
      render: (user) => {
        const fullName = [user.prenom, user.nom]
          .filter(Boolean)
          .join(" ");

        return (
          <div className="min-w-0">
            <p className="truncate font-semibold text-text">
              {fullName || user.pseudo || "Utilisateur"}
            </p>

            {user.pseudo && fullName && (
              <p className="truncate text-xs text-muted">
                @{user.pseudo}
              </p>
            )}
          </div>
        );
      },
    },

    {
      key: "email",
      label: "Email",
      render: (user) => (
        <span className="text-sm text-text">
          {user.email || "—"}
        </span>
      ),
    },

    {
      key: "ville",
      label: "Ville",
      render: (user) => (
        <span className="text-sm text-text">
          {user.ville?.nom || user.ville?.nom_ville || "—"}
        </span>
      ),
    },

    {
      key: "role",
      label: "Rôle",
      render: (user) => {
        const role =
          user.role?.nom ||
          user.role?.libelle ||
          "Utilisateur";

        return (
          <span className="inline-flex rounded-lg border-2 border-text bg-background px-2 py-1 text-xs font-bold text-text">
            {role}
          </span>
        );
      },
    },

    {
      key: "created_at",
      label: "Inscription",
      render: (user) => {
        if (!user.created_at) {
          return (
            <span className="text-sm text-muted">
              —
            </span>
          );
        }

        return (
          <span className="whitespace-nowrap text-sm text-text">
            {new Date(user.created_at).toLocaleDateString("fr-FR")}
          </span>
        );
      },
    },

    {
      key: "actions",
      label: "Actions",
      render: (user) => (
        <div
          className="flex items-center gap-2"
          onClick={(event) => event.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => onRowClick?.(user)}
            className="rounded-lg border-2 border-text bg-jaune px-3 py-2 text-xs font-bold text-text transition hover:-translate-y-0.5 active:translate-y-0"
          >
            Modifier
          </button>

          <button
            type="button"
            onClick={() => onDelete?.(user)}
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
      data={users}
      loading={loading}
      emptyMessage="Aucun utilisateur trouvé."
      rowKey={(user) => user.Id_users}
      onRowClick={onRowClick}
    />
  );
}

export default UserTable;