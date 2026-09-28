import { Op } from "sequelize";

import SubCategory from "../../../models/SubCategory.js";
import Category from "../../../models/Category.js";

export const getAdminSubCategoriesService = async ({
  page = 1,
  limit = 20,
  search = "",
  categoryId,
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

  if (categoryId) {
    where.Id_categories = categoryId;
  }

  const { rows, count } = await SubCategory.findAndCountAll({
    where,
    limit: limitNumber,
    offset,
    order: [["nom", "ASC"]],
    include: [
      {
        model: Category,
        attributes: [
          "Id_categories",
          "nom",
        ],
      },
    ],
  });

  return {
    subCategories: rows,
    pagination: {
      page: pageNumber,
      limit: limitNumber,
      total: count,
      totalPages: Math.ceil(count / limitNumber),
    },
  };
};

export const getAdminSubCategoryByIdService = async (id) => {
  return await SubCategory.findByPk(id, {
    include: [
      {
        model: Category,
        attributes: [
          "Id_categories",
          "nom",
        ],
      },
    ],
  });
};

export const createAdminSubCategoryService = async ({
  nom,
  Id_categories,
}) => {
  if (!nom?.trim()) {
    const error = new Error(
      "Le nom de la sous-catégorie est obligatoire."
    );

    error.status = 400;

    throw error;
  }

  if (!Id_categories) {
    const error = new Error(
      "La catégorie est obligatoire."
    );

    error.status = 400;

    throw error;
  }

  const category = await Category.findByPk(Id_categories);

  if (!category) {
    const error = new Error(
      "La catégorie indiquée n'existe pas."
    );

    error.status = 404;

    throw error;
  }

  return await SubCategory.create({
    nom: nom.trim(),
    Id_categories,
  });
};

export const updateAdminSubCategoryService = async (
  id,
  {
    nom,
    Id_categories,
  }
) => {
  const subCategory = await SubCategory.findByPk(id);

  if (!subCategory) {
    return null;
  }

  if (!nom?.trim()) {
    const error = new Error(
      "Le nom de la sous-catégorie est obligatoire."
    );

    error.status = 400;

    throw error;
  }

  if (!Id_categories) {
    const error = new Error(
      "La catégorie est obligatoire."
    );

    error.status = 400;

    throw error;
  }

  const category = await Category.findByPk(Id_categories);

  if (!category) {
    const error = new Error(
      "La catégorie indiquée n'existe pas."
    );

    error.status = 404;

    throw error;
  }

  await subCategory.update({
    nom: nom.trim(),
    Id_categories,
  });

  return await getAdminSubCategoryByIdService(id);
};

export const deleteAdminSubCategoryService = async (id) => {
  const subCategory = await SubCategory.findByPk(id);

  if (!subCategory) {
    return false;
  }

  await subCategory.destroy();

  return true;
};