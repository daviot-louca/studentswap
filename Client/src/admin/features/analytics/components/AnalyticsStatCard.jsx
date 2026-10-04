function AnalyticsStatCard({
    label,
    value,
    description,
  }) {
    return (
      <article className="rounded-2xl border-2 border-text bg-white p-5 shadow-[4px_4px_0_rgba(14,11,31,0.8)]">
        <p className="text-sm font-semibold text-muted">
          {label}
        </p>
  
        <p className="mt-2 font-display text-3xl font-bold text-text">
          {value ?? "—"}
        </p>
  
        {description && (
          <p className="mt-2 text-xs font-medium leading-5 text-muted">
            {description}
          </p>
        )}
      </article>
    );
  }
  
  export default AnalyticsStatCard;