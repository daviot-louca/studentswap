import { Op } from "sequelize";

import Category from "../../../models/Category.js";

export const getAdminCategoriesService = async ({
  page = 1,
  limit = 20,
  search = "",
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

  const { rows, count } = await Category.findAndCountAll({
    where,
    limit: limitNumber,
    offset,
    order: [["nom", "ASC"]],
  });

  return {
    categories: rows,
    pagination: {
      page: pageNumber,
      limit: limitNumber,
      total: count,
      totalPages: Math.ceil(count / limitNumber),
    },
  };
};

export const getAdminCategoryByIdService = async (id) => {
  return await Category.findByPk(id);
};

export const createAdminCategoryService = async ({ nom }) => {
  if (!nom?.trim()) {
    const error = new Error("Le nom de la catégorie est obligatoire.");
    error.status = 400;
    throw error;
  }

  return await Category.create({
    nom: nom.trim(),
  });
};

export const updateAdminCategoryService = async (id, { nom }) => {
  const category = await Category.findByPk(id);

  if (!category) {
    return null;
  }

  if (!nom?.trim()) {
    const error = new Error("Le nom de la catégorie est obligatoire.");
    error.status = 400;
    throw error;
  }

  await category.update({
    nom: nom.trim(),
  });

  return category;
};

export const deleteAdminCategoryService = async (id) => {
  const category = await Category.findByPk(id);

  if (!category) {
    return false;
  }

  await category.destroy();

  return true;
};