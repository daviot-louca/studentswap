function DashboardActivity({
  usersLast7Days = [],
  articlesLast7Days = [],
}) {
  const usersData = Array.isArray(usersLast7Days)
    ? usersLast7Days
    : [];

  const articlesData = Array.isArray(articlesLast7Days)
    ? articlesLast7Days
    : [];

  const totalUsers = usersData.reduce(
    (sum, item) => sum + Number(item?.count ?? 0),
    0,
  );

  const totalArticles = articlesData.reduce(
    (sum, item) => sum + Number(item?.count ?? 0),
    0,
  );

  const total = totalUsers + totalArticles;

  return (
    <section className="rounded-2xl border-2 border-text bg-white p-5 shadow-[4px_4px_0_rgba(14,11,31,0.8)]">
      <div className="mb-6">
        <h2 className="font-display text-lg font-bold text-text">
          Activité des 7 derniers jours
        </h2>

        <p className="mt-1 text-sm text-muted">
          Évolution de l'activité récente sur la plateforme.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border-2 border-text bg-background p-4">
          <p className="text-sm font-semibold text-muted">
            Nouveaux utilisateurs
          </p>

          <p className="mt-2 font-display text-3xl font-bold text-text">
            {totalUsers}
          </p>

          <p className="mt-1 text-xs font-medium text-muted">
            sur les 7 derniers jours
          </p>
        </div>

        <div className="rounded-xl border-2 border-text bg-background p-4">
          <p className="text-sm font-semibold text-muted">
            Nouveaux articles
          </p>

          <p className="mt-2 font-display text-3xl font-bold text-text">
            {totalArticles}
          </p>

          <p className="mt-1 text-xs font-medium text-muted">
            sur les 7 derniers jours
          </p>
        </div>

        <div className="rounded-xl border-2 border-text bg-jaune p-4">
          <p className="text-sm font-semibold text-text">
            Activité totale
          </p>

          <p className="mt-2 font-display text-3xl font-bold text-text">
            {total}
          </p>

          <p className="mt-1 text-xs font-medium text-text">
            utilisateurs + articles
          </p>
        </div>
      </div>
    </section>
  );
}

export default DashboardActivity;