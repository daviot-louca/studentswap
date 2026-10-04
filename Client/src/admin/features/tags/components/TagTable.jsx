function TagTable({
  tags = [],
  loading = false,
  onDelete,
  deletingTagId = null,
}) {
  if (loading) {
    return (
      <div className="flex min-h-97.5 items-center justify-center">
        <p className="text-sm text-muted">
          Chargement des tags...
        </p>
      </div>
    );
  }

  if (tags.length === 0) {
    return (
      <div className="flex min-h-97.5 items-center justify-center rounded-2xl border-2 border-dashed border-text bg-background px-6 text-center">
        <div>
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl border-2 border-text bg-white text-lg font-bold text-text">
            #
          </div>

          <p className="font-semibold text-text">
            Aucun tag
          </p>

          <p className="mt-1 text-sm text-muted">
            Utilisez le panneau de droite pour
            ajouter les premiers tags.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-start gap-3">
      {tags.map((tag) => {
        const isDeleting =
          deletingTagId === tag.Id_tags;

        return (
          <div
            key={tag.Id_tags}
            className="
              group
              inline-flex
              w-fit
              max-w-full
              items-center
              gap-3
              rounded-xl
              border-2
              border-text
              bg-white
              px-4
              py-3
              transition
              hover:-translate-y-0.5
            "
          >
            <div className="min-w-0 max-w-70">
              <p className="truncate text-sm font-semibold text-text">
                {tag.nom || "Sans nom"}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onDelete?.(tag)}
              disabled={isDeleting}
              aria-label={`Supprimer ${
                tag.nom || "ce tag"
              }`}
              className="
                flex
                h-8
                w-8
                shrink-0
                items-center
                justify-center
                rounded-lg
                border-2
                border-text
                bg-rose-100
                text-sm
                font-bold
                text-text
                transition
                hover:bg-rose-200
                disabled:cursor-not-allowed
                disabled:opacity-50
              "
            >
              {isDeleting ? "..." : "×"}
            </button>
          </div>
        );
      })}
    </div>
  );
}

export default TagTable;