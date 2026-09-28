import { Op } from "sequelize";

import Report from "../../../models/Report.js";
import Article from "../../../models/Article.js";
import User from "../../../models/User.js";

export const getAdminModerationService = async ({
  page = 1,
  limit = 20,
  search = "",
  statut,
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

  const { rows, count } = await Report.findAndCountAll({
    where,
    limit: limitNumber,
    offset,
    order: [["created_at", "DESC"]],

    include: [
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
    ],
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

export const getAdminModerationByIdService = async (id) => {
  return await Report.findByPk(id, {
    include: [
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
    ],
  });
};

export const resolveAdminModerationService = async (id) => {
  const report = await Report.findByPk(id);

  if (!report) {
    return null;
  }

  await report.update({
    statut: "traite",
  });

  return report;
};

export const rejectAdminModerationService = async (id) => {
  const report = await Report.findByPk(id);

  if (!report) {
    return null;
  }

  await report.update({
    statut: "rejete",
  });

  return report;
};

export const deleteReportedArticleService = async (id) => {
  const article = await Article.findByPk(id);

  if (!article) {
    return false;
  }

  await article.destroy();

  return true;
};