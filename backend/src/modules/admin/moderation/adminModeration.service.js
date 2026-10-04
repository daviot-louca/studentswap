import { Op } from "sequelize";

import Report from "../../../models/Report.js";
import Article from "../../../models/Article.js";
import User from "../../../models/User.js";

const ALLOWED_SANCTIONS = [
  "none",
  "warning",
  "suspension",
  "ban",
];

const ALLOWED_SUSPENSION_DURATIONS = [
  1,
  3,
  7,
  14,
  30,
  90,
];

const buildReportIncludes = () => [
  {
    model: User,
    as: "user",
    attributes: [
      "Id_users",
      "prenom",
      "nom",
      "pseudo",
      "email",
    ],
    required: false,
  },
  {
    model: User,
    as: "reportedUser",
    attributes: [
      "Id_users",
      "prenom",
      "nom",
      "pseudo",
      "email",
    ],
    required: false,
  },
  {
    model: Article,
    as: "article",
    attributes: [
      "Id_articles",
      "titre",
      "description",
      "Id_users",
    ],
    required: false,
  },
];

export const getAdminModerationService = async ({
  page = 1,
  limit = 20,
  search = "",
  statut,
}) => {
  const pageNumber = Math.max(
    Number(page) || 1,
    1
  );

  const limitNumber = Math.min(
    Math.max(Number(limit) || 20, 1),
    100
  );

  const offset =
    (pageNumber - 1) * limitNumber;

  const where = {};

  if (search?.trim()) {
    where[Op.or] = [
      {
        motif: {
          [Op.iLike]: `%${search.trim()}%`,
        },
      },
      {
        description: {
          [Op.iLike]: `%${search.trim()}%`,
        },
      },
    ];
  }

  if (statut) {
    where.statut = statut;
  }

  const { rows, count } =
    await Report.findAndCountAll({
      where,
      limit: limitNumber,
      offset,
      order: [["created_at", "DESC"]],
      include: buildReportIncludes(),
    });

  return {
    reports: rows,
    pagination: {
      page: pageNumber,
      limit: limitNumber,
      total: count,
      totalPages: Math.ceil(
        count / limitNumber
      ),
    },
  };
};

export const getAdminModerationByIdService =
  async (id) => {
    return await Report.findByPk(id, {
      include: buildReportIncludes(),
    });
  };

export const resolveAdminModerationService =
  async (id) => {
    const report =
      await Report.findByPk(id);

    if (!report) {
      return null;
    }

    await report.update({
      statut: "traite",
    });

    return report;
  };

export const rejectAdminModerationService =
  async (id) => {
    const report =
      await Report.findByPk(id);

    if (!report) {
      return null;
    }

    await report.update({
      statut: "rejete",
    });

    return report;
  };

/**
 * Applique une décision de modération.
 */
export const moderateAdminModerationService =
  async ({
    reportId,
    userId,
    articleId,
    sanction = "none",
    suspensionDuration = null,
    reason = null,
    adminId = null,
  }) => {
    if (
      !ALLOWED_SANCTIONS.includes(
        sanction
      )
    ) {
      throw new Error(
        "INVALID_SANCTION"
      );
    }

    const report =
      await Report.findByPk(reportId);

    if (!report) {
      throw new Error(
        "SIGNALMENT_NOT_FOUND"
      );
    }

    /*
     * On récupère l'utilisateur depuis
     * le signalement si userId n'est pas
     * fourni par le frontend.
     */
    const reportedUserId =
      userId ||
      report.Id_user_signale;

    let user = null;

    if (reportedUserId) {
      user = await User.findByPk(
        reportedUserId
      );

      if (!user) {
        throw new Error(
          "USER_NOT_FOUND"
        );
      }
    }

    let action = {
      type: sanction,
      reason: reason?.trim() || null,
      adminId,
      reportId,
      articleId:
        articleId ||
        report.Id_articles ||
        null,
    };

    /*
     * Aucune sanction.
     */
    if (sanction === "none") {
      await report.update({
        statut: "traite",
      });
    }

    /*
     * Avertissement.
     *
     * Le signalement est traité.
     * Le motif est conservé dans la réponse
     * de modération.
     */
    if (sanction === "warning") {
      await report.update({
        statut: "traite",
      });
    }

    /*
     * Suspension temporaire.
     */
    if (sanction === "suspension") {
      const duration =
        Number(suspensionDuration);

      if (
        !ALLOWED_SUSPENSION_DURATIONS.includes(
          duration
        )
      ) {
        throw new Error(
          "INVALID_SUSPENSION_DURATION"
        );
      }

      if (!user) {
        throw new Error(
          "USER_NOT_FOUND"
        );
      }

      const suspendedUntil =
        new Date(
          Date.now() +
            duration *
              24 *
              60 *
              60 *
              1000
        );

      /*
       * Nécessite la colonne
       * suspended_until dans User.
       */
      await user.update({
        status: "suspended",
        suspended_until:
          suspendedUntil,
        banned_reason:
          reason?.trim() || null,
      });

      await report.update({
        statut: "traite",
      });

      action = {
        ...action,
        type: "suspension",
        duration,
        suspendedUntil,
      };
    }

    /*
     * Bannissement définitif.
     */
    if (sanction === "ban") {
      if (!user) {
        throw new Error(
          "USER_NOT_FOUND"
        );
      }

      await user.update({
        status: "banned",
        banned_at: new Date(),
        banned_reason:
          reason?.trim() || null,
        suspended_until: null,
      });

      await report.update({
        statut: "traite",
      });

      action = {
        ...action,
        type: "ban",
      };
    }

    /*
     * Retour complet avec les données
     * actualisées.
     */
    const updatedReport =
      await Report.findByPk(
        reportId,
        {
          include:
            buildReportIncludes(),
        }
      );

    return {
      report: updatedReport,
      user,
      action,
    };
  };

export const deleteReportedArticleService =
  async (id) => {
    const article =
      await Article.findByPk(id);

    if (!article) {
      return false;
    }

    await article.destroy();

    return true;
  };