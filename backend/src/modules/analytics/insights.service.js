import { QueryTypes } from "sequelize";

import sequelize from "../../config/database.js";

/*
 * Statistiques admin calculées sur les tables réelles
 * (users, articles, propositions_troc, messages...).
 * Les événements analytics ne servent qu'aux swipes :
 * eux seuls n'existent pas ailleurs en base.
 */

const ALLOWED_DAYS = [7, 30, 90, 365];

const query = (sql, replacements) =>
  sequelize.query(sql, { replacements, type: QueryTypes.SELECT });

const countBetween = async (table, column, start, end, extra = "") => {
  const [row] = await query(
    `SELECT COUNT(*)::int AS count FROM "${table}"
     WHERE "${column}" >= :start AND "${column}" < :end ${extra}`,
    { start, end },
  );

  return row.count;
};

// Valeur sur la période + valeur sur la période précédente (même durée)
const compare = async (table, column, period, extra = "") => {
  const [current, previous] = await Promise.all([
    countBetween(table, column, period.start, period.end, extra),
    countBetween(table, column, period.previousStart, period.start, extra),
  ]);

  return { current, previous };
};

/*
 * Série journalière : une ligne par jour, même les jours à 0
 * (generate_series), pour que les courbes ne sautent pas de dates.
 */
const dailySeries = (table, column, period, extra = "") =>
  query(
    `SELECT TO_CHAR(day, 'YYYY-MM-DD') AS date, COALESCE(t.count, 0)::int AS count
     FROM generate_series(DATE(:start), DATE(:end) - INTERVAL '1 day', INTERVAL '1 day') AS day
     LEFT JOIN (
       SELECT DATE("${column}") AS d, COUNT(*) AS count
       FROM "${table}"
       WHERE "${column}" >= :start AND "${column}" < :end ${extra}
       GROUP BY d
     ) t ON t.d = day
     ORDER BY day`,
    { start: period.start, end: period.end },
  );

export const getAnalyticsInsightsService = async ({ days } = {}) => {
  const periodDays = ALLOWED_DAYS.includes(Number(days)) ? Number(days) : 30;

  // Bornes en jours entiers : de minuit il y a N jours à demain minuit
  const end = new Date();
  end.setHours(0, 0, 0, 0);
  end.setDate(end.getDate() + 1);

  const start = new Date(end);
  start.setDate(start.getDate() - periodDays);

  const previousStart = new Date(start);
  previousStart.setDate(previousStart.getDate() - periodDays);

  const period = { start, end, previousStart };

  const acceptedWhere = `AND statut = 'acceptee'`;

  const [
    newUsers,
    activeUsers,
    newArticles,
    proposals,
    exchanges,
    messages,
    favorites,
    reports,
    totals,
    seriesUsers,
    seriesArticles,
    seriesProposals,
    seriesExchanges,
    seriesMessages,
    byCategory,
    byType,
    byCity,
    funnel,
    topArticles,
    topUsers,
  ] = await Promise.all([
    compare("users", "created_at", period),
    // updated_at bouge à chaque ouverture de l'app (/auth/me)
    compare("users", "updated_at", period),
    compare("articles", "created_at", period),
    compare("propositions_troc", "created_at", period),
    compare("propositions_troc", "updated_at", period, acceptedWhere),
    compare("messages", "created_at", period),
    compare("favorites", "created_at", period),
    compare("reports", "created_at", period),

    query(
      `SELECT
        (SELECT COUNT(*)::int FROM users) AS users,
        (SELECT COUNT(*)::int FROM articles) AS articles,
        (SELECT COUNT(*)::int FROM articles WHERE est_vendu = false) AS "articlesAvailable",
        (SELECT COUNT(*)::int FROM articles WHERE est_vendu = true) AS "articlesSold",
        (SELECT COUNT(*)::int FROM propositions_troc WHERE statut = 'en_attente') AS "proposalsPending",
        (SELECT COUNT(*)::int FROM reports WHERE statut = 'en_attente') AS "reportsPending",
        (SELECT COUNT(*)::int FROM users WHERE status = 'suspended') AS "usersSuspended",
        (SELECT COUNT(*)::int FROM users WHERE status = 'banned') AS "usersBanned"`,
    ),

    dailySeries("users", "created_at", period),
    dailySeries("articles", "created_at", period),
    dailySeries("propositions_troc", "created_at", period),
    dailySeries("propositions_troc", "updated_at", period, acceptedWhere),
    dailySeries("messages", "created_at", period),

    query(
      `SELECT c.nom AS label, COUNT(a."Id_articles")::int AS count
       FROM articles a
       JOIN "subCategories" s ON s."Id_subCategories" = a."Id_subCategories"
       JOIN categories c ON c."Id_categories" = s."Id_categories"
       WHERE a.created_at >= :start AND a.created_at < :end
       GROUP BY c.nom ORDER BY count DESC LIMIT 10`,
      { start, end },
    ),
    query(
      `SELECT t.nom AS label, COUNT(a."Id_articles")::int AS count
       FROM articles a
       JOIN type_annonces t ON t."Id_typeAnnonce" = a."Id_typeAnnonce"
       WHERE a.created_at >= :start AND a.created_at < :end
       GROUP BY t.nom ORDER BY count DESC`,
      { start, end },
    ),
    query(
      `SELECT v.nom AS label, COUNT(u."Id_users")::int AS count
       FROM users u
       JOIN villes v ON v."Id_villes" = u."Id_villes"
       GROUP BY v.nom ORDER BY count DESC LIMIT 10`,
    ),

    // Entonnoir sur la période : swipes droite -> demandes -> acceptées -> reçues
    query(
      `SELECT
        (SELECT COUNT(*)::int FROM analytics_events
          WHERE event = 'SWIPE_RIGHT' AND created_at >= :start AND created_at < :end) AS "swipesRight",
        (SELECT COUNT(*)::int FROM analytics_events
          WHERE event = 'SWIPE_LEFT' AND created_at >= :start AND created_at < :end) AS "swipesLeft",
        (SELECT COUNT(*)::int FROM propositions_troc
          WHERE created_at >= :start AND created_at < :end) AS proposals,
        (SELECT COUNT(*)::int FROM propositions_troc
          WHERE statut = 'acceptee' AND created_at >= :start AND created_at < :end) AS accepted,
        (SELECT COUNT(*)::int FROM propositions_troc
          WHERE reception_demandeur = 'recu' AND created_at >= :start AND created_at < :end) AS received`,
      { start, end },
    ),

    query(
      `SELECT a."Id_articles" AS id, a.titre AS label, COUNT(f."Id_favorites")::int AS count
       FROM favorites f JOIN articles a ON a."Id_articles" = f."Id_articles"
       GROUP BY a."Id_articles", a.titre ORDER BY count DESC LIMIT 5`,
    ),
    query(
      `SELECT u."Id_users" AS id, u.pseudo AS label, COUNT(a."Id_articles")::int AS count
       FROM articles a JOIN users u ON u."Id_users" = a."Id_users"
       WHERE a.created_at >= :start AND a.created_at < :end
       GROUP BY u."Id_users", u.pseudo ORDER BY count DESC LIMIT 5`,
      { start, end },
    ),
  ]);

  return {
    days: periodDays,
    period: { start, end },
    kpis: {
      newUsers,
      activeUsers,
      newArticles,
      proposals,
      exchanges,
      messages,
      favorites,
      reports,
    },
    totals: totals[0],
    series: {
      users: seriesUsers,
      articles: seriesArticles,
      proposals: seriesProposals,
      exchanges: seriesExchanges,
      messages: seriesMessages,
    },
    breakdowns: {
      byCategory,
      byType,
      byCity,
    },
    funnel: funnel[0],
    top: {
      articles: topArticles,
      users: topUsers,
    },
  };
};
