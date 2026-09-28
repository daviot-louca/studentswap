import { Op } from "sequelize";

import Report from "../../../models/Report.js";

export const getAdminReportsService = async ({
  page = 1,
  limit = 20,
  search = "",
  status,
}) => {
  const pageNumber = Math.max(Number(page) || 1, 1);
  const limitNumber = Math.min(
    Math.max(Number(limit) || 20, 1),
    100
  );

  const offset = (pageNumber - 1) * limitNumber;

  const where = {};

  if (search?.trim()) {
    where[Op.or] = [
      // À adapter aux vrais champs du modèle Report
    ];
  }

  if (status) {
    // À adapter au vrai champ de statut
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

  await report.update(data);

  return await Report.findByPk(id);
};

export const deleteAdminReportService = async (id) => {
  const report = await Report.findByPk(id);

  if (!report) {
    return false;
  }

  await report.destroy();

  return true;
};