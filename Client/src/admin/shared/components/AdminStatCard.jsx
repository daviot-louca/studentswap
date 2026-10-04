function AdminStatCard({
    label,
    value,
    description,
    icon,
    trend,
    trendLabel,
  }) {
    return (
      <article className="rounded-2xl border-2 border-text bg-white p-5 shadow-[4px_4px_0_rgba(14,11,31,0.8)]">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-muted">{label}</p>
  
            <p className="mt-2 font-display text-3xl font-bold text-text">
              {value ?? "—"}
            </p>
          </div>
  
          {icon && (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-text bg-jaune text-sm font-bold">
              {icon}
            </div>
          )}
        </div>
  
        {(description || trend !== undefined) && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {trend !== undefined && trend !== null && (
              <span className="rounded-lg border-2 border-text bg-background px-2 py-1 text-xs font-bold">
                {trend}
              </span>
            )}
  
            {trendLabel && (
              <span className="text-xs font-medium text-muted">
                {trendLabel}
              </span>
            )}
  
            {description && (
              <span className="text-xs font-medium text-muted">
                {description}
              </span>
            )}
          </div>
        )}
      </article>
    );
  }
  
  export default AdminStatCard;