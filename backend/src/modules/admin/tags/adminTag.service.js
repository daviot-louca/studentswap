import { Op } from "sequelize";

import Tag from "../../../models/Tag.js";
import SubCategory from "../../../models/SubCategory.js";

export const getAdminTagsService = async ({
  page = 1,
  limit = 20,
  search = "",
  subCategoryId,
}) => {
  const pageNumber = Math.max(Number(page) || 1, 1);

  const limitNumber = Math.min(
    Math.max(Number(limit) || 20, 1),
    100
  );

  const offset = (pageNumber - 1) * limitNumber;

  const where = {};

  if (search?.trim()) {
    where.nom = {
      [Op.iLike]: `%${search.trim()}%`,
    };
  }

  if (subCategoryId) {
    where.Id_subCategories = subCategoryId;
  }

  const { rows, count } = await Tag.findAndCountAll({
    where,
    limit: limitNumber,
    offset,
    order: [["nom", "ASC"]],
    include: [
      {
        model: SubCategory,
        attributes: [
          "Id_subCategories",
          "nom",
          "Id_categories",
        ],
      },
    ],
  });

  return {
    tags: rows,
    pagination: {
      page: pageNumber,
      limit: limitNumber,
      total: count,
      totalPages: Math.ceil(count / limitNumber),
    },
  };
};

export const getAdminTagByIdService = async (id) => {
  return await Tag.findByPk(id, {
    include: [
      {
        model: SubCategory,
        attributes: [
          "Id_subCategories",
          "nom",
          "Id_categories",
        ],
      },
    ],
  });
};

export const createAdminTagService = async ({
  nom,
  Id_subCategories,
}) => {
  if (!nom?.trim()) {
    const error = new Error(
      "Au moins un nom de tag est obligatoire."
    );

    error.status = 400;
    throw error;
  }

  if (!Id_subCategories) {
    const error = new Error(
      "La sous-catégorie est obligatoire."
    );

    error.status = 400;
    throw error;
  }

  const subCategory = await SubCategory.findByPk(
    Id_subCategories
  );

  if (!subCategory) {
    const error = new Error(
      "La sous-catégorie indiquée n'existe pas."
    );

    error.status = 404;
    throw error;
  }

  // Permet d'envoyer plusieurs tags séparés par des virgules.
  // Exemple : "ordinateur, laptop, macbook, pc portable"
  const tags = nom
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
    .filter(
      (tag, index, array) =>
        array.findIndex(
          (value) => value.toLowerCase() === tag.toLowerCase()
        ) === index
    );

  if (tags.length === 0) {
    const error = new Error(
      "Au moins un nom de tag valide est obligatoire."
    );

    error.status = 400;
    throw error;
  }

  const createdTags = await Tag.bulkCreate(
    tags.map((tag) => ({
      nom: tag,
      Id_subCategories,
    }))
  );

  return createdTags;
};

export const updateAdminTagService = async (
  id,
  {
    nom,
    Id_subCategories,
  }
) => {
  const tag = await Tag.findByPk(id);

  if (!tag) {
    return null;
  }

  if (!nom?.trim()) {
    const error = new Error(
      "Le nom du tag est obligatoire."
    );

    error.status = 400;
    throw error;
  }

  if (!Id_subCategories) {
    const error = new Error(
      "La sous-catégorie est obligatoire."
    );

    error.status = 400;
    throw error;
  }

  const subCategory = await SubCategory.findByPk(
    Id_subCategories
  );

  if (!subCategory) {
    const error = new Error(
      "La sous-catégorie indiquée n'existe pas."
    );

    error.status = 404;
    throw error;
  }

  await tag.update({
    nom: nom.trim(),
    Id_subCategories,
  });

  return await getAdminTagByIdService(id);
};

export const deleteAdminTagService = async (id) => {
  const tag = await Tag.findByPk(id);

  if (!tag) {
    return false;
  }

  await tag.destroy();

  return true;
};