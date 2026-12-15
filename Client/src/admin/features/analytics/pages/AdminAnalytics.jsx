import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, Clock, RefreshCw, UserX } from "lucide-react";

import AdminPageHeader from "../../../shared/components/AdminPageHeader";

import {
  BarList,
  ChartCard,
  Funnel,
  KpiTile,
  SeriesTable,
  TimeSeriesChart,
} from "../components/InsightsCharts";

import { getAnalyticsInsights } from "../api/analytics.api";

const PERIODS = [
  { days: 7, label: "7 jours" },
  { days: 30, label: "30 jours" },
  { days: 90, label: "3 mois" },
  { days: 365, label: "1 an" },
];

const SERIES = [
  { key: "users", label: "Inscriptions" },
  { key: "articles", label: "Annonces" },
  { key: "proposals", label: "Propositions" },
  { key: "exchanges", label: "Échanges" },
  { key: "messages", label: "Messages" },
];

const TAB_BASE =
  "rounded-xl border-2 border-text px-3 py-1.5 text-xs font-bold transition";

function AdminAnalytics() {
  const [days, setDays] = useState(30);
  const [seriesKey, setSeriesKey] = useState("users");
  const [showTable, setShowTable] = useState(false);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadInsights = useCallback(async (periodDays) => {
    try {
      setLoading(true);
      setError("");

      const response = await getAnalyticsInsights({ days: periodDays });

      setData(response?.data ?? null);
    } catch (err) {
      console.error("Erreur statistiques admin :", err);

      setError(
        err?.response?.data?.message ||
          "Impossible de récupérer les statistiques.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadInsights(days);
  }, [days, loadInsights]);

  const periodSelector = (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Période">
      {PERIODS.map((period) => (
        <button
          key={period.days}
          type="button"
          onClick={() => setDays(period.days)}
          aria-pressed={days === period.days}
          className={`${TAB_BASE} ${
            days === period.days
              ? "bg-jaune shadow-[2px_2px_0_rgba(14,11,31,0.8)]"
              : "bg-white hover:bg-background"
          }`}
        >
          {period.label}
        </button>
      ))}

      <button
        type="button"
        onClick={() => loadInsights(days)}
        className={`${TAB_BASE} flex items-center gap-1 bg-white hover:bg-background`}
        aria-label="Actualiser"
      >
        <RefreshCw size={14} />
      </button>
    </div>
  );

  const header = (
    <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <AdminPageHeader
        title="Statistiques"
        description="Activité réelle de Swapply, comparée à la période précédente de même durée."
      />
      {periodSelector}
    </div>
  );

  if (loading && !data) {
    return (
      <div>
        {header}
        <div className="flex min-h-64 items-center justify-center rounded-2xl border-2 border-text bg-white shadow-[4px_4px_0_rgba(14,11,31,0.8)]">
          <p className="text-sm font-semibold text-muted">
            Chargement des statistiques...
          </p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div>
        {header}
        <div
          role="alert"
          className="rounded-2xl border-2 border-text bg-white p-6 shadow-[4px_4px_0_rgba(14,11,31,0.8)]"
        >
          <p className="text-sm text-text">{error || "Aucune donnée."}</p>
          <button
            type="button"
            onClick={() => loadInsights(days)}
            className="mt-4 rounded-xl border-2 border-text bg-jaune px-4 py-2 text-sm font-bold text-text"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  const { kpis, totals, series, breakdowns, funnel, top } = data;
  const currentSeries = SERIES.find((item) => item.key === seriesKey);

  const todo = [
    {
      icon: AlertTriangle,
      label: "Signalements en attente",
      value: totals.reportsPending,
      to: "/admin/moderation",
    },
    {
      icon: Clock,
      label: "Propositions en attente",
      value: totals.proposalsPending,
    },
    {
      icon: UserX,
      label: "Comptes suspendus / bannis",
      value: `${totals.usersSuspended} / ${totals.usersBanned}`,
      to: "/admin/users",
    },
  ];

  return (
    <div className={loading ? "opacity-60 transition" : "transition"}>
      {header}

      {/* À TRAITER */}
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {todo.map((item) => {
          const content = (
            <>
              <item.icon size={20} className="shrink-0 text-text" aria-hidden="true" />
              <span className="min-w-0 flex-1 text-sm font-semibold text-text">
                {item.label}
              </span>
              <span className="font-display text-xl font-bold text-text">
                {item.value}
              </span>
            </>
          );
          const className =
            "flex items-center gap-3 rounded-2xl border-2 border-text bg-white p-4 shadow-[3px_3px_0_rgba(14,11,31,0.8)]";

          return item.to ? (
            <Link key={item.label} to={item.to} className={`${className} hover:bg-background`}>
              {content}
            </Link>
          ) : (
            <div key={item.label} className={className}>
              {content}
            </div>
          );
        })}
      </div>

      {/* KPI */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiTile label="Nouveaux membres" {...kpis.newUsers} />
        <KpiTile label="Membres actifs" {...kpis.activeUsers} />
        <KpiTile label="Annonces publiées" {...kpis.newArticles} />
        <KpiTile label="Échanges conclus" {...kpis.exchanges} />
        <KpiTile label="Propositions" {...kpis.proposals} />
        <KpiTile label="Messages" {...kpis.messages} />
        <KpiTile label="Favoris ajoutés" {...kpis.favorites} />
        <KpiTile label="Signalements" {...kpis.reports} />
      </div>

      {/* TOTAUX */}
      <p className="mt-4 text-sm text-muted">
        Au total : <strong className="text-text">{totals.users}</strong> membres,{" "}
        <strong className="text-text">{totals.articles}</strong> annonces dont{" "}
        <strong className="text-text">{totals.articlesAvailable}</strong> disponibles et{" "}
        <strong className="text-text">{totals.articlesSold}</strong> échangées.
      </p>

      {/* COURBE */}
      <div className="mt-6">
        <ChartCard
          title={`${currentSeries.label} par jour`}
          subtitle="Survolez la courbe pour le détail d’un jour."
          action={
            <button
              type="button"
              onClick={() => setShowTable((value) => !value)}
              className="text-xs font-bold text-primary underline"
            >
              {showTable ? "Voir le graphique" : "Voir le tableau"}
            </button>
          }
        >
          <div className="mb-4 flex flex-wrap gap-2" role="tablist">
            {SERIES.map((item) => (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={seriesKey === item.key}
                onClick={() => setSeriesKey(item.key)}
                className={`${TAB_BASE} ${
                  seriesKey === item.key
                    ? "bg-text text-white"
                    : "bg-white text-text hover:bg-background"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {showTable ? (
            <SeriesTable data={series[seriesKey]} label={currentSeries.label} />
          ) : (
            <TimeSeriesChart data={series[seriesKey]} label={currentSeries.label} />
          )}
        </ChartCard>
      </div>

      {/* ENTONNOIR + TYPES */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Du swipe à l’échange"
          subtitle="Combien d’intérêts deviennent de vrais échanges."
        >
          <Funnel
            steps={[
              { label: "Swipes à droite", count: funnel.swipesRight },
              { label: "Propositions envoyées", count: funnel.proposals },
              { label: "Propositions acceptées", count: funnel.accepted },
              { label: "Réceptions confirmées", count: funnel.received },
            ]}
          />
          <p className="mt-4 text-xs text-muted">
            {funnel.swipesLeft} swipes à gauche sur la période.
          </p>
        </ChartCard>

        <ChartCard title="Dons ou échanges" subtitle="Annonces publiées sur la période.">
          <BarList items={breakdowns.byType} />
        </ChartCard>
      </div>

      {/* RÉPARTITIONS */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ChartCard title="Catégories" subtitle="Annonces publiées sur la période.">
          <BarList items={breakdowns.byCategory} />
        </ChartCard>

        <ChartCard title="Villes" subtitle="Membres par ville (tous les membres).">
          <BarList items={breakdowns.byCity} />
        </ChartCard>
      </div>

      {/* TOPS */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ChartCard title="Annonces les plus mises en favori" subtitle="Depuis le lancement.">
          <BarList items={top.articles} />
        </ChartCard>

        <ChartCard title="Membres les plus actifs" subtitle="Annonces publiées sur la période.">
          <BarList items={top.users} />
        </ChartCard>
      </div>
    </div>
  );
}

export default AdminAnalytics;
