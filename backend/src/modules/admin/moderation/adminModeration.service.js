import { Op } from "sequelize";
import { clearAuthCache } from "../../../middlewares/auth.middlewares.js";

import Report from "../../../models/Report.js";
import Article from "../../../models/Article.js";
import User from "../../../models/User.js";
import { sendMail } from "../../../utils/mailer.js";
import { createNotification } from "../../aboutUsers/notifications/notifications.service.js";

const CONTACT_EMAIL =
  process.env.CONTACT_EMAIL || "louca.daviot.pro@gmail.com";

/*
 * Exposé des motifs (DSA, art. 17) : tout utilisateur visé par une
 * décision de modération est informé de la décision, de son motif
 * et de la possibilité de la contester.
 * Email + notification : un compte banni ne voit plus l'application.
 */
export const informUserOfModeration = async ({ user, decision, reason }) => {
  if (!user?.Id_users) {
    return;
  }

  const motif = reason?.trim() || "non-respect des conditions d'utilisation";
  const contest = `Tu peux contester cette décision en répondant à ${CONTACT_EMAIL} dans un délai de 6 mois.`;
  const contenu = `Décision de modération : ${decision}. Motif : ${motif}.`;

  try {
    await createNotification({
      userId: user.Id_users,
      type: "moderation",
      contenu: `${contenu} ${contest}`,
    });
  } catch (error) {
    console.error("Erreur notification modération :", error?.message || error);
  }

  if (!user.email) {
    return;
  }

  try {
    await sendMail({
      to: user.email,
      subject: "Swapply : décision de modération",
      text: `Bonjour ${user.pseudo || ""},\n\n${contenu}\n\nCette décision a été prise par l'équipe de modération de Swapply, à la suite d'un signalement, sans recours à un traitement automatisé.\n\n${contest}`,
    });
  } catch (error) {
    console.error("Erreur email modération :", error?.message || error);
  }
};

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
      clearAuthCache(user.Id_users);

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
      clearAuthCache(user.Id_users);

      await report.update({
        statut: "traite",
      });

      action = {
        ...action,
        type: "ban",
      };
    }

    const decisions = {
      warning: "avertissement",
      suspension: `suspension du compte pendant ${suspensionDuration} jour(s)`,
      ban: "bannissement définitif du compte",
    };

    if (decisions[sanction]) {
      await informUserOfModeration({
        user,
        decision: decisions[sanction],
        reason,
      });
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
  async (id, reason = null) => {
    const article =
      await Article.findByPk(id);

    if (!article) {
      return false;
    }

    const owner = await User.findByPk(article.Id_users);

    await article.destroy();

    await informUserOfModeration({
      user: owner,
      decision: `suppression de ton annonce « ${article.titre} »`,
      reason,
    });

    return true;
  };