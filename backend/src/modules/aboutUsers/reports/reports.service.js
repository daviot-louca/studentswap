import {
  Report,
  User,
  Article,
} from "../../../models/index.js";

import {
  trackEvent,
} from "../../analytics/analytics.service.js";

import {
  ANALYTICS_EVENTS,
} from "../../analytics/analytics.events.js";

export const getAllReports = async () => {
  return await Report.findAll({
    include: [
      {
        association: "user",
        attributes: [
          "Id_users",
          "pseudo",
          "prenom",
          "nom",
        ],
      },
      {
        association: "article",
        attributes: [
          "Id_articles",
          "titre",
        ],
      },
      {
        association: "reportedUser",
        attributes: [
          "Id_users",
          "pseudo",
          "prenom",
          "nom",
        ],
      },
    ],

    order: [["created_at", "DESC"]],
  });
};

export const createUserReport = async (
  reporterId,
  reportedUserId,
  motif,
  description,
) => {
  if (reporterId === reportedUserId) {
    const error = new Error(
      "Vous ne pouvez pas vous signaler vous-même.",
    );

    error.statusCode = 400;

    throw error;
  }

  const [reporter, reportedUser] = await Promise.all([
    User.findByPk(reporterId),
    User.findByPk(reportedUserId),
  ]);

  if (!reporter || !reportedUser) {
    const error = new Error(
      "Utilisateur introuvable.",
    );

    error.statusCode = 404;

    throw error;
  }

  const existingReport = await Report.findOne({
    where: {
      Id_users: reporterId,
      Id_user_signale: reportedUserId,
    },
  });

  if (existingReport) {
    const error = new Error(
      "Vous avez déjà signalé cet utilisateur.",
    );

    error.statusCode = 409;

    throw error;
  }

  const report = await Report.create({
    Id_users: reporterId,
    Id_user_signale: reportedUserId,
    motif: motif.trim(),
    description: description?.trim() || null,
    created_at: new Date(),
    updated_at: new Date(),
  });

  try {
    await trackEvent({
      event: ANALYTICS_EVENTS.REPORT_CREATED,

      userId: reporterId,

      metadata: {
        Id_reports: report.Id_reports,
        type: "user",
        Id_user_signale: reportedUserId,
        motif: motif.trim(),
      },
    });
  } catch (analyticsError) {
    console.error(
      "Erreur analytics REPORT_CREATED utilisateur :",
      analyticsError.message,
    );
  }

  return report;
};

export const getMyReports = async (userId) => {
  return Report.findAll({
    where: {
      Id_users: userId,
    },

    include: [
      {
        association: "article",
        attributes: [
          "Id_articles",
          "titre",
        ],
      },
    ],

    order: [["created_at", "DESC"]],
  });
};

export const getReportById = async (reportId) => {
  const report = await Report.findByPk(reportId, {
    include: [
      {
        association: "user",
        attributes: [
          "Id_users",
          "pseudo",
          "prenom",
          "nom",
        ],
      },
      {
        association: "article",
        attributes: [
          "Id_articles",
          "titre",
        ],
      },
    ],
  });

  if (!report) {
    const error = new Error(
      "Signalement introuvable.",
    );

    error.statusCode = 404;

    throw error;
  }

  return report;
};

export const createReport = async (
  userId,
  articleId,
  motif,
) => {
  const user = await User.findByPk(userId);

  if (!user) {
    const error = new Error(
      "Utilisateur introuvable.",
    );

    error.statusCode = 404;

    throw error;
  }

  const article = await Article.findByPk(articleId);

  if (!article) {
    const error = new Error(
      "Article introuvable.",
    );

    error.statusCode = 404;

    throw error;
  }

  const existingReport = await Report.findOne({
    where: {
      Id_users: userId,
      Id_articles: articleId,
    },
  });

  if (existingReport) {
    const error = new Error(
      "Vous avez déjà signalé cet article.",
    );

    error.statusCode = 409;

    throw error;
  }

  const report = await Report.create({
    Id_users: userId,
    Id_articles: articleId,
    motif: motif.trim(),
    created_at: new Date(),
    updated_at: new Date(),
  });

  try {
    await trackEvent({
      event: ANALYTICS_EVENTS.REPORT_CREATED,

      userId,

      articleId,

      metadata: {
        Id_reports: report.Id_reports,
        type: "article",
        Id_articles: articleId,
        motif: motif.trim(),
      },
    });
  } catch (analyticsError) {
    console.error(
      "Erreur analytics REPORT_CREATED article :",
      analyticsError.message,
    );
  }

  return report;
};

export const deleteReport = async (
  reportId,
  userId = null,
) => {
  const report = await Report.findByPk(reportId);

  if (!report) {
    const error = new Error(
      "Signalement introuvable.",
    );

    error.statusCode = 404;

    throw error;
  }

  if (
    userId &&
    report.Id_users !== userId
  ) {
    const error = new Error(
      "Vous ne pouvez pas supprimer ce signalement.",
    );

    error.statusCode = 403;

    throw error;
  }

  await report.destroy();

  return report;
};