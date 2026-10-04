import { useCallback, useEffect, useState } from "react";

import AdminPageHeader from "../../../shared/components/AdminPageHeader";

import AnalyticsStatCard from "../components/AnalyticsStatCard";
import AnalyticsCharts from "../components/AnalyticsCharts";

import {
  getAnalyticsOverview,
  getAnalyticsActivity,
  getAnalyticsSwipes,
  getAnalyticsPropositions,
  getAnalyticsReports,
} from "../api/analytics.api";

function AdminAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [
        overviewResponse,
        activityResponse,
        swipesResponse,
        propositionsResponse,
        reportsResponse,
      ] = await Promise.all([
        getAnalyticsOverview(),
        getAnalyticsActivity(),
        getAnalyticsSwipes(),
        getAnalyticsPropositions(),
        getAnalyticsReports(),
      ]);

      setAnalytics({
        overview: overviewResponse?.data ?? {},
        activity: activityResponse?.data ?? [],
        swipes: swipesResponse?.data ?? {},
        propositions: propositionsResponse?.data ?? {},
        reports: reportsResponse?.data ?? {},
      });
    } catch (err) {
      console.error("Erreur analytics admin :", err);

      setError(
        err?.response?.data?.message ||
          "Impossible de récupérer les données Analytics.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadAnalytics();
  }, [loadAnalytics]);

  if (loading) {
    return (
      <div>
        <AdminPageHeader
          title="Analytics"
          description="Analysez l'activité de StudentSwap."
        />

        <div className="flex min-h-64 items-center justify-center rounded-2xl border-2 border-text bg-white shadow-[4px_4px_0_rgba(14,11,31,0.8)]">
          <p className="text-sm font-semibold text-muted">
            Chargement des analytics...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <AdminPageHeader
          title="Analytics"
          description="Analysez l'activité de StudentSwap."
        />

        <div
          role="alert"
          className="rounded-2xl border-2 border-text bg-rose-100 p-6 shadow-[4px_4px_0_rgba(14,11,31,0.8)]"
        >
          <h2 className="font-display text-lg font-bold text-text">
            Erreur
          </h2>

          <p className="mt-2 text-sm leading-6 text-text">
            {error}
          </p>

          <button
            type="button"
            onClick={loadAnalytics}
            className="mt-4 rounded-xl border-2 border-text bg-jaune px-4 py-3 text-sm font-bold text-text shadow-[3px_3px_0_rgba(14,11,31,0.8)] transition hover:-translate-y-0.5 active:translate-y-0 active:shadow-none"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  const overview = analytics?.overview ?? {};
  const activity = analytics?.activity ?? [];
  const swipes = analytics?.swipes ?? {};
  const propositions = analytics?.propositions ?? {};
  const reports = analytics?.reports ?? {};

  const totalUsers = Number(overview.users ?? 0);
  const newUsers = Number(overview.newUsers ?? 0);
  const activeUsers = Number(overview.activeUsers ?? 0);
  const totalArticles = Number(overview.articles ?? 0);
  const totalEvents = Number(overview.events ?? 0);

  const totalSwipes = Number(
    swipes.total ??
      Number(swipes.left ?? 0) +
        Number(swipes.right ?? 0),
  );

  const totalPropositions = Number(
    propositions.total ??
      Number(propositions.created ?? 0) +
        Number(propositions.accepted ?? 0) +
        Number(propositions.refused ?? 0),
  );

  const totalReports = Number(
    reports.total ??
      Number(reports.created ?? 0) +
        Number(reports.resolved ?? 0) +
        Number(reports.rejected ?? 0),
  );

  return (
    <div>
      <AdminPageHeader
        title="Analytics"
        description="Analysez l'activité de StudentSwap à partir des événements enregistrés."
      />

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AnalyticsStatCard
          label="Utilisateurs"
          value={totalUsers}
          description="Nombre total d'utilisateurs enregistrés."
        />

        <AnalyticsStatCard
          label="Nouveaux utilisateurs"
          value={newUsers}
          description="Utilisateurs inscrits sur la période analysée."
        />

        <AnalyticsStatCard
          label="Utilisateurs actifs"
          value={activeUsers}
          description="Utilisateurs ayant réalisé une action sur la période."
        />

        <AnalyticsStatCard
          label="Articles"
          value={totalArticles}
          description="Nombre total d'articles enregistrés."
        />

        <AnalyticsStatCard
          label="Swipes"
          value={totalSwipes}
          description="Nombre total de swipes enregistrés."
        />

        <AnalyticsStatCard
          label="Propositions"
          value={totalPropositions}
          description="Propositions d'échange enregistrées."
        />

        <AnalyticsStatCard
          label="Signalements"
          value={totalReports}
          description="Signalements enregistrés."
        />

        <AnalyticsStatCard
          label="Événements"
          value={totalEvents}
          description="Événements Analytics enregistrés sur la période."
        />
      </section>

      <section className="mt-8">
        <AnalyticsCharts
          activity={activity}
          swipes={swipes}
          propositions={propositions}
          reports={reports}
        />
      </section>
    </div>
  );
}

export default AdminAnalytics;