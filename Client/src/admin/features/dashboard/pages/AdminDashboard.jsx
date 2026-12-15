import { useEffect, useState } from "react";

import AdminPageHeader from "../../../shared/components/AdminPageHeader";

import { getAdminDashboard } from "../api/dashboard.api";

import DashboardStats from "../components/DashboardStats";
import DashboardActivity from "../components/DashboardActivity";

function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getAdminDashboard();

        setDashboard(data);
      } catch (err) {
        console.error("Erreur dashboard admin :", err);

        setError(
          err?.response?.data?.message ||
            "Impossible de récupérer les données du tableau de bord.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div>
        <AdminPageHeader
          title="Dashboard"
          description="Vue d'ensemble de l'activité de Swapply."
        />

        <div className="flex min-h-64 items-center justify-center rounded-2xl border-2 border-text bg-white shadow-[4px_4px_0_rgba(14,11,31,0.8)]">
          <p className="text-sm font-semibold text-muted">
            Chargement du tableau de bord...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <AdminPageHeader
          title="Dashboard"
          description="Vue d'ensemble de l'activité de Swapply."
        />

        <div
          role="alert"
          className="rounded-2xl border-2 border-text bg-rose-100 p-6 shadow-[4px_4px_0_rgba(14,11,31,0.8)]"
        >
          <h2 className="font-display text-lg font-bold text-text">
            Erreur
          </h2>

          <p className="mt-2 text-sm leading-6 text-text">{error}</p>
        </div>
      </div>
    );
  }

  const users = dashboard?.users || {};
  const articles = dashboard?.articles || {};
  const reports = dashboard?.reports || {};
  const propositions = dashboard?.propositions || {};
  const activity = dashboard?.activity || {};

  return (
    <div>
      <AdminPageHeader
        title="Dashboard"
        description="Vue d'ensemble de l'activité de Swapply."
      />

      <DashboardStats
        usersCount={users.total ?? 0}
        articlesCount={articles.total ?? 0}
        reportsCount={reports.total ?? 0}
        propositionsCount={propositions.total ?? 0}
      />

      <section className="mt-8">
        <DashboardActivity
          usersLast7Days={activity?.usersLast7Days ?? []}
          articlesLast7Days={activity?.articlesLast7Days ?? []}
        />
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border-2 border-text bg-white p-5 shadow-[4px_4px_0_rgba(14,11,31,0.8)]">
          <p className="text-sm font-semibold text-muted">
            Nouveaux utilisateurs aujourd'hui
          </p>

          <p className="mt-2 font-display text-3xl font-bold text-text">
            {users.newToday ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border-2 border-text bg-white p-5 shadow-[4px_4px_0_rgba(14,11,31,0.8)]">
          <p className="text-sm font-semibold text-muted">
            Nouveaux utilisateurs ce mois-ci
          </p>

          <p className="mt-2 font-display text-3xl font-bold text-text">
            {users.newThisMonth ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border-2 border-text bg-white p-5 shadow-[4px_4px_0_rgba(14,11,31,0.8)]">
          <p className="text-sm font-semibold text-muted">
            Signalements en attente
          </p>

          <p className="mt-2 font-display text-3xl font-bold text-text">
            {reports.pending ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border-2 border-text bg-white p-5 shadow-[4px_4px_0_rgba(14,11,31,0.8)]">
          <p className="text-sm font-semibold text-muted">
            Propositions en attente
          </p>

          <p className="mt-2 font-display text-3xl font-bold text-text">
            {propositions.pending ?? 0}
          </p>
        </div>
      </section>
    </div>
  );
}

export default AdminDashboard;