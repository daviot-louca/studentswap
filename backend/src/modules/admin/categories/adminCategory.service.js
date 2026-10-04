import { Op } from "sequelize";

import Category from "../../../models/Category.js";
import SubCategory from "../../../models/SubCategory.js";

export const getAdminCategoriesService = async ({
  page = 1,
  limit = 20,
  search = "",
}) => {
  const pageNumber = Math.max(
    Number(page) || 1,
    1,
  );

  const limitNumber = Math.min(
    Math.max(Number(limit) || 20, 1),
    100,
  );

  const offset =
    (pageNumber - 1) * limitNumber;

  const where = {};

  if (search?.trim()) {
    where.nom = {
      [Op.iLike]: `%${search.trim()}%`,
    };
  }

  const { rows, count } =
    await Category.findAndCountAll({
      where,

      limit: limitNumber,

      offset,

      order: [["nom", "ASC"]],
    });

  const categories =
    await Promise.all(
      rows.map(async (category) => {
        const subCategoriesCount =
          await SubCategory.count({
            where: {
              Id_categories:
                category.Id_categories,
            },
          });

        const categoryData =
          category.toJSON();

        return {
          ...categoryData,
          subCategoriesCount,
        };
      }),
    );

  return {
    categories,

    pagination: {
      page: pageNumber,
      limit: limitNumber,
      total: count,
      totalPages: Math.ceil(
        count / limitNumber,
      ),
    },
  };
};

export const getAdminCategoryByIdService =
  async (id) => {
    const category =
      await Category.findByPk(id);

    if (!category) {
      return null;
    }

    const subCategories =
      await SubCategory.findAll({
        where: {
          Id_categories: id,
        },

        order: [["nom", "ASC"]],
      });

    return {
      ...category.toJSON(),

      subCategories,

      subCategoriesCount:
        subCategories.length,
    };
  };

export const createAdminCategoryService =
  async ({ nom }) => {
    const cleanedName =
      nom?.trim();

    if (!cleanedName) {
      const error = new Error(
        "Le nom de la catégorie est obligatoire.",
      );

      error.status = 400;

      throw error;
    }

    return await Category.create({
      nom: cleanedName,
    });
  };

export const updateAdminCategoryService =
  async (id, { nom }) => {
    const category =
      await Category.findByPk(id);

    if (!category) {
      return null;
    }

    const cleanedName =
      nom?.trim();

    if (!cleanedName) {
      const error = new Error(
        "Le nom de la catégorie est obligatoire.",
      );

      error.status = 400;

      throw error;
    }

    await category.update({
      nom: cleanedName,
      updated_at: new Date(),
    });

    return category;
  };

export const deleteAdminCategoryService =
  async (id) => {
    const category =
      await Category.findByPk(id);

    if (!category) {
      return false;
    }

    const subCategoriesCount =
      await SubCategory.count({
        where: {
          Id_categories: id,
        },
      });

    if (subCategoriesCount > 0) {
      const error = new Error(
        "Cette catégorie possède encore des sous-catégories. Supprimez ou déplacez-les avant de supprimer la catégorie.",
      );

      error.status = 409;

      throw error;
    }

    await category.destroy();

    return true;
  };