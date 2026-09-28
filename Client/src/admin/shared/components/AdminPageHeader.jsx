function AdminPageHeader({
    title,
    description,
    action,
    actionLabel,
  }) {
    return (
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-text sm:text-2xl">
            {title}
          </h2>
  
          {description && (
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
              {description}
            </p>
          )}
        </div>
  
        {action && actionLabel && (
          <button
            type="button"
            onClick={action}
            className="rounded-xl border-2 border-text bg-jaune px-4 py-3 text-sm font-bold text-text shadow-[3px_3px_0_rgba(14,11,31,0.8)] transition active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
          >
            {actionLabel}
          </button>
        )}
      </div>
    );
  }
  
  export default AdminPageHeader;