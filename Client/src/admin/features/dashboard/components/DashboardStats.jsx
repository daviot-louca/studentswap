import AdminStatCard from "../../../shared/components/AdminStatCard";

function DashboardStats({
  usersCount = 0,
  articlesCount = 0,
  reportsCount = 0,
  propositionsCount = 0,
}) {
  return (
    <section
      aria-label="Statistiques principales"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <AdminStatCard
        label="Utilisateurs"
        value={usersCount}
        icon="U"
        description="Utilisateurs enregistrés"
      />

      <AdminStatCard
        label="Articles"
        value={articlesCount}
        icon="A"
        description="Articles publiés"
      />

      <AdminStatCard
        label="Signalements"
        value={reportsCount}
        icon="!"
        description="Signalements enregistrés"
      />

      <AdminStatCard
        label="Propositions"
        value={propositionsCount}
        icon="↔"
        description="Propositions de troc"
      />
    </section>
  );
}

export default DashboardStats;