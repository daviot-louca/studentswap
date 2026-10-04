import AdminTable from "../../../shared/components/AdminTable";

function SubCategoryTable({
  subCategories = [],
  loading = false,
  onRowClick,
  onDelete,
}) {
  const getCategoryName = (subCategory) => {
    return (
      subCategory.category?.nom ||
      subCategory.Category?.nom ||
      "—"
    );
  };

  const getTagsCount = (subCategory) => {
    if (Array.isArray(subCategory.tags)) {
      return subCategory.tags.length;
    }

    if (
      subCategory.tagsCount !== undefined &&
      subCategory.tagsCount !== null
    ) {
      return Number(subCategory.tagsCount) || 0;
    }

    if (
      subCategory.tags_count !== undefined &&
      subCategory.tags_count !== null
    ) {
      return Number(subCategory.tags_count) || 0;
    }

    return 0;
  };

  const columns = [
    {
      key: "nom",
      label: "Sous-catégorie",
      render: (subCategory) => (
        <div className="min-w-0">
          <p className="truncate font-semibold text-text">
            {subCategory.nom || "Sans nom"}
          </p>
        </div>
      ),
    },

    {
      key: "category",
      label: "Catégorie",
      render: (subCategory) => (
        <span className="inline-flex rounded-lg border-2 border-text bg-background px-2 py-1 text-xs font-bold text-text">
          {getCategoryName(subCategory)}
        </span>
      ),
    },

    {
      key: "tags",
      label: "Tags",
      render: (subCategory) => (
        <span className="inline-flex min-w-8 justify-center rounded-lg border-2 border-text bg-background px-2 py-1 text-xs font-bold text-text">
          {getTagsCount(subCategory)}
        </span>
      ),
    },

    {
      key: "created_at",
      label: "Date de création",
      render: (subCategory) => {
        if (!subCategory.created_at) {
          return (
            <span className="text-sm text-muted">
              —
            </span>
          );
        }

        const date = new Date(
          subCategory.created_at,
        );

        if (Number.isNaN(date.getTime())) {
          return (
            <span className="text-sm text-muted">
              —
            </span>
          );
        }

        return (
          <span className="whitespace-nowrap text-sm text-text">
            {date.toLocaleDateString("fr-FR")}
          </span>
        );
      },
    },

    {
      key: "actions",
      label: "Actions",
      render: (subCategory) => (
        <div
          className="flex items-center gap-2"
          onClick={(event) =>
            event.stopPropagation()
          }
        >
          <button
            type="button"
            onClick={() =>
              onRowClick?.(subCategory)
            }
            className="rounded-lg border-2 border-text bg-jaune px-3 py-2 text-xs font-bold text-text transition hover:-translate-y-0.5 active:translate-y-0"
          >
            Modifier
          </button>

          <button
            type="button"
            onClick={() =>
              onDelete?.(subCategory)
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
      data={subCategories}
      loading={loading}
      emptyMessage="Aucune sous-catégorie trouvée."
      rowKey={(subCategory) =>
        subCategory.Id_subCategories
      }
      onRowClick={onRowClick}
    />
  );
}

export default SubCategoryTable;