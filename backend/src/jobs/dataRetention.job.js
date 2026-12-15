import { Op } from "sequelize";

import AnalyticsEvent from "../models/analytics.model.js";
import { Notification, Report, Role, User } from "../models/index.js";
import { supprimerCompteService } from "../modules/aboutUsers/users/user.service.js";

/*
 * Durées de conservation annoncées dans la politique de
 * confidentialité (Client/src/user/shared/legal/LegalPage.jsx).
 * Si une durée change ici, mettre le texte à jour aussi.
 */
const DAY = 24 * 60 * 60 * 1000;
const ONE_YEAR = 365 * DAY;
const INACTIVE_ACCOUNT_DELAY = 3 * ONE_YEAR;

const yearsAgo = (delay) => new Date(Date.now() - delay);

const purgeAnalytics = () =>
  AnalyticsEvent.destroy({
    where: { created_at: { [Op.lt]: yearsAgo(ONE_YEAR) } },
  });

const purgeClosedReports = () =>
  Report.destroy({
    where: {
      statut: ["traite", "rejete"],
      updated_at: { [Op.lt]: yearsAgo(ONE_YEAR) },
    },
  });

const purgeOldNotifications = () =>
  Notification.destroy({
    where: { created_at: { [Op.lt]: yearsAgo(ONE_YEAR) } },
  });

/*
 * Compte sans connexion depuis 3 ans (updated_at est mis à jour
 * à chaque connexion). Les administrateurs ne sont jamais supprimés.
 */
const purgeInactiveAccounts = async () => {
  const inactiveUsers = await User.findAll({
    where: { updated_at: { [Op.lt]: yearsAgo(INACTIVE_ACCOUNT_DELAY) } },
    attributes: ["Id_users"],
    include: [
      {
        model: Role,
        as: "role",
        attributes: [],
        where: { nom: { [Op.ne]: "admin" } },
      },
    ],
  });

  for (const user of inactiveUsers) {
    try {
      await supprimerCompteService(user.Id_users);
    } catch (error) {
      console.error(
        "Purge compte inactif impossible :",
        user.Id_users,
        error?.message || error,
      );
    }
  }

  return inactiveUsers.length;
};

export const runDataRetention = async () => {
  try {
    const [analytics, reports, notifications] = await Promise.all([
      purgeAnalytics(),
      purgeClosedReports(),
      purgeOldNotifications(),
    ]);
    const accounts = await purgeInactiveAccounts();

    console.log(
      `🧹 Purge RGPD : ${analytics} stats, ${reports} signalements, ${notifications} notifications, ${accounts} comptes inactifs`,
    );
  } catch (error) {
    console.error("Erreur purge RGPD :", error?.message || error);
  }
};

// Au démarrage puis une fois par jour
export const startDataRetentionJob = () => {
  runDataRetention();
  setInterval(runDataRetention, DAY).unref();
};
