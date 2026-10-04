function AdminEmptyState({
    title = "Aucune donnée",
    description = "Aucun élément ne correspond aux critères actuels.",
    action,
    actionLabel,
  }) {
    return (
      <div className="flex min-h-52 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-text bg-white px-6 py-10 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-text bg-jaune font-display text-lg font-bold">
          —
        </div>
  
        <h3 className="mt-4 font-display text-lg font-bold text-text">
          {title}
        </h3>
  
        {description && (
          <p className="mt-2 max-w-md text-sm leading-6 text-muted">
            {description}
          </p>
        )}
  
        {action && actionLabel && (
          <button
            type="button"
            onClick={action}
            className="mt-5 rounded-xl border-2 border-text bg-jaune px-4 py-3 text-sm font-bold text-text shadow-[3px_3px_0_rgba(14,11,31,0.8)] transition active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
          >
            {actionLabel}
          </button>
        )}
      </div>
    );
  }
  
  export default AdminEmptyState;