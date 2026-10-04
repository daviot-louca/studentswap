import AdminTable from "../../../shared/components/AdminTable";

function CategoryTable({
  categories = [],
  loading = false,
  onRowClick,
  onDelete,
}) {
  const columns = [
    {
      key: "nom",
      label: "Catégorie",
      render: (category) => (
        <div className="min-w-0">
          <p className="truncate font-semibold text-text">
            {category.nom || "Sans nom"}
          </p>
        </div>
      ),
    },

    {
      key: "subCategories",
      label: "Sous-catégories",
      render: (category) => {
        const count =
          Number.isFinite(
            Number(
              category.subCategoriesCount,
            ),
          )
            ? Number(
                category.subCategoriesCount,
              )
            : Array.isArray(
                  category.subCategories,
                )
              ? category.subCategories.length
              : Number(
                    category.subcategoriesCount,
                  ) || 0;

        return (
          <span className="inline-flex min-w-8 justify-center rounded-lg border-2 border-text bg-background px-2 py-1 text-xs font-bold text-text">
            {count}
          </span>
        );
      },
    },

    {
      key: "created_at",
      label: "Date de création",
      render: (category) => {
        if (!category.created_at) {
          return (
            <span className="text-sm text-muted">
              —
            </span>
          );
        }

        return (
          <span className="whitespace-nowrap text-sm text-text">
            {new Date(
              category.created_at,
            ).toLocaleDateString("fr-FR")}
          </span>
        );
      },
    },

    {
      key: "actions",
      label: "Actions",
      render: (category) => (
        <div
          className="flex items-center gap-2"
          onClick={(event) =>
            event.stopPropagation()
          }
        >
          <button
            type="button"
            onClick={() =>
              onRowClick?.(category)
            }
            className="rounded-lg border-2 border-text bg-jaune px-3 py-2 text-xs font-bold text-text transition hover:-translate-y-0.5 active:translate-y-0"
          >
            Gérer
          </button>

          <button
            type="button"
            onClick={() =>
              onDelete?.(category)
            }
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
      data={categories}
      loading={loading}
      emptyMessage="Aucune catégorie trouvée."
      rowKey={(category) =>
        category.Id_categories
      }
      onRowClick={onRowClick}
    />
  );
}

export default CategoryTable;