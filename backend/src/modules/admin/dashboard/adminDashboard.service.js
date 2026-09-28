import { Op, fn, col, literal } from "sequelize";

import User from "../../../models/User.js";
import Article from "../../../models/Article.js";
import Report from "../../../models/Report.js";
import Proposition from "../../../models/PropositionTroc.js";

export const getAdminDashboardService = async () => {
  const now = new Date();

  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);

  const startOfMonth = new Date(
    now.getFullYear(),
    now.getMonth(),
    1
  );

  const startOfSevenDays = new Date(now);
  startOfSevenDays.setDate(
    startOfSevenDays.getDate() - 6
  );
  startOfSevenDays.setHours(0, 0, 0, 0);

  const [
    totalUsers,
    newUsersToday,
    newUsersThisMonth,

    totalArticles,
    newArticlesToday,

    totalReports,
    pendingReports,
    resolvedReports,
    rejectedReports,

    totalPropositions,
    pendingPropositions,

    usersLast7Days,
    articlesLast7Days,
  ] = await Promise.all([
    User.count(),

    User.count({
      where: {
        created_at: {
          [Op.gte]: startOfToday,
        },
      },
    }),

    User.count({
      where: {
        created_at: {
          [Op.gte]: startOfMonth,
        },
      },
    }),

    Article.count(),

    Article.count({
      where: {
        created_at: {
          [Op.gte]: startOfToday,
        },
      },
    }),

    Report.count(),

    Report.count({
      where: {
        statut: "en_attente",
      },
    }),

    Report.count({
      where: {
        statut: "traite",
      },
    }),

    Report.count({
      where: {
        statut: "rejete",
      },
    }),

    Proposition.count(),

    Proposition.count({
      where: {
        statut: "en_attente",
      },
    }),

    User.findAll({
      attributes: [
        [
          fn(
            "DATE",
            col("created_at")
          ),
          "date",
        ],
        [
          fn(
            "COUNT",
            col("Id_users")
          ),
          "count",
        ],
      ],
      where: {
        created_at: {
          [Op.gte]: startOfSevenDays,
        },
      },
      group: [
        literal(
          'DATE("created_at")'
        ),
      ],
      order: [
        [
          literal(
            'DATE("created_at")'
          ),
          "ASC",
        ],
      ],
      raw: true,
    }),

    Article.findAll({
      attributes: [
        [
          fn(
            "DATE",
            col("created_at")
          ),
          "date",
        ],
        [
          fn(
            "COUNT",
            col("Id_articles")
          ),
          "count",
        ],
      ],
      where: {
        created_at: {
          [Op.gte]: startOfSevenDays,
        },
      },
      group: [
        literal(
          'DATE("created_at")'
        ),
      ],
      order: [
        [
          literal(
            'DATE("created_at")'
          ),
          "ASC",
        ],
      ],
      raw: true,
    }),
  ]);

  return {
    users: {
      total: totalUsers,
      newToday: newUsersToday,
      newThisMonth: newUsersThisMonth,
    },

    articles: {
      total: totalArticles,
      newToday: newArticlesToday,
    },

    reports: {
      total: totalReports,
      pending: pendingReports,
      resolved: resolvedReports,
      rejected: rejectedReports,
    },

    propositions: {
      total: totalPropositions,
      pending: pendingPropositions,
    },

    activity: {
      usersLast7Days,
      articlesLast7Days,
    },
  };
};