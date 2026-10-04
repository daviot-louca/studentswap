import { Op } from "sequelize";

import Report from "../../../models/Report.js";

import { trackEvent } from "../../analytics/analytics.service.js";

import { ANALYTICS_EVENTS } from "../../analytics/analytics.events.js";

export const getAdminReportsService = async ({
  page = 1,
  limit = 20,
  search = "",
  status,
}) => {
  const pageNumber = Math.max(Number(page) || 1, 1);

  const limitNumber = Math.min(Math.max(Number(limit) || 20, 1), 100);

  const offset = (pageNumber - 1) * limitNumber;

  const where = {};

  if (search?.trim()) {
    where[Op.or] = [
      // À adapter aux vrais champs du modèle Report
    ];
  }

  if (status) {
    where.status = status;
  }

  const { rows, count } = await Report.findAndCountAll({
    where,
    limit: limitNumber,
    offset,
    order: [["created_at", "DESC"]],
  });

  return {
    reports: rows,

    pagination: {
      page: pageNumber,
      limit: limitNumber,
      total: count,
      totalPages: Math.ceil(count / limitNumber),
    },
  };
};

export const getAdminReportByIdService = async (id) => {
  return await Report.findByPk(id);
};

export const updateAdminReportService = async (id, data) => {
  const report = await Report.findByPk(id);

  if (!report) {
    return null;
  }

  const previousStatus = report.status;

  await report.update(data);

  const updatedReport = await Report.findByPk(id);

  const newStatus = updatedReport.status;

  /*
   * Analytics :
   * On enregistre uniquement un événement
   * lorsqu'on passe réellement à un nouveau statut.
   */

  if (previousStatus !== newStatus && newStatus) {
    let event = null;

    if (newStatus === "resolved" || newStatus === "RESOLVED") {
      event = ANALYTICS_EVENTS.REPORT_RESOLVED;
    }

    if (newStatus === "rejected" || newStatus === "REJECTED") {
      event = ANALYTICS_EVENTS.REPORT_REJECTED;
    }

    if (event) {
      try {
        await trackEvent({
          event,

          userId: data.Id_users || data.adminId || null,

          metadata: {
            Id_reports: updatedReport.Id_reports,

            previousStatus,

            newStatus,
          },
        });
      } catch (analyticsError) {
        /*
         * Une erreur Analytics ne doit jamais
         * empêcher l'admin de modifier le signalement.
         */
        console.error("Erreur analytics report :", analyticsError.message);
      }
    }
  }

  return updatedReport;
};

export const deleteAdminReportService = async (id) => {
  const report = await Report.findByPk(id);

  if (!report) {
    return false;
  }

  await report.destroy();

  return true;
};
