import { informUserOfModeration } from "../moderation/adminModeration.service.js";
import { Op } from "sequelize";

import Article from "../../../models/Article.js";
import User from "../../../models/User.js";
import SubCategory from "../../../models/SubCategory.js";
import EtatArticle from "../../../models/EtatArticle.js";
import Tag from "../../../models/Tag.js";

export const getAdminArticlesService = async ({
  page = 1,
  limit = 20,
  search = "",
}) => {
  const pageNumber = Math.max(Number(page) || 1, 1);
  const limitNumber = Math.min(Math.max(Number(limit) || 20, 1), 100);
  const offset = (pageNumber - 1) * limitNumber;

  const where = {};

  if (search?.trim()) {
    where[Op.or] = [
      {
        titre: {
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

  const { rows, count } = await Article.findAndCountAll({
    where,
    limit: limitNumber,
    offset,
    distinct: true,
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
      },

      {
        model: SubCategory,
        as: "subCategory",
        attributes: [
          "Id_subCategories",
          "nom",
          "Id_categories",
        ],

        include: [
          {
            model: Tag,
            as: "tags",
            attributes: [
              "Id_tags",
              "nom",
            ],
          },
        ],
      },

      {
        model: EtatArticle,
        as: "etat",
        attributes: [
          "Id_etatArticle",
          "nom",
        ],
      },
    ],
  });

  return {
    articles: rows,
    pagination: {
      page: pageNumber,
      limit: limitNumber,
      total: count,
      totalPages: Math.ceil(count / limitNumber),
    },
  };
};

export const getAdminArticleByIdService = async (id) => {
  return await Article.findByPk(id, {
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
      },

      {
        model: SubCategory,
        as: "subCategory",
        attributes: [
          "Id_subCategories",
          "nom",
          "Id_categories",
        ],

        include: [
          {
            model: Tag,
            as: "tags",
            attributes: [
              "Id_tags",
              "nom",
            ],
          },
        ],
      },

      {
        model: EtatArticle,
        as: "etat",
        attributes: [
          "Id_etatArticle",
          "nom",
        ],
      },
    ],
  });
};

export const updateAdminArticleService = async (id, data) => {
  const article = await Article.findByPk(id);

  if (!article) {
    return null;
  }

  const allowedFields = [
    "titre",
    "description",
    "souhaite_echange",
    "Id_subCategories",
    "Id_etatArticle",
    "Id_typeAnnonce",
  ];

  const updates = {};

  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      updates[field] = data[field];
    }
  }

  await article.update(updates);

  return await getAdminArticleByIdService(id);
};

export const deleteAdminArticleService = async (id, reason = null) => {
  const article = await Article.findByPk(id);

  if (!article) {
    return false;
  }

  const owner = await User.findByPk(article.Id_users);

  await article.destroy();

  // Exposé des motifs (DSA, art. 17)
  await informUserOfModeration({
    user: owner,
    decision: `suppression de ton annonce « ${article.titre} »`,
    reason,
  });

  return true;
};