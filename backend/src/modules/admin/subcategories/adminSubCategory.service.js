import { Op, literal } from "sequelize";

import SubCategory from "../../../models/SubCategory.js";
import Category from "../../../models/Category.js";

export const getAdminSubCategoriesService = async ({
  page = 1,
  limit = 20,
  search = "",
  categoryId,
} = {}) => {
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

  /*
   * Les IDs sont des UUID.
   * On les conserve donc sous forme de string.
   */
  if (
    categoryId !== undefined &&
    categoryId !== null &&
    categoryId !== ""
  ) {
    where.Id_categories =
      String(categoryId);
  }

  const { rows, count } =
    await SubCategory.findAndCountAll({
      where,

      attributes: [
        "Id_subCategories",
        "nom",
        "Id_categories",
        [
          literal(
            '(SELECT COUNT(*) FROM "tags" WHERE "tags"."Id_subCategories" = "SubCategory"."Id_subCategories")',
          ),
          "tagsCount",
        ],
      ],

      include: [
        {
          model: Category,
          as: "category",

          attributes: [
            "Id_categories",
            "nom",
          ],
        },
      ],

      order: [["nom", "ASC"]],

      limit: limitNumber,
      offset,
    });

  const subCategories = rows.map(
    (subCategory) => {
      const data =
        typeof subCategory.toJSON ===
        "function"
          ? subCategory.toJSON()
          : subCategory;

      return {
        Id_subCategories:
          data.Id_subCategories
            ? String(
                data.Id_subCategories,
              )
            : null,

        nom: data.nom || "",

        tagsCount:
          Number(data.tagsCount) || 0,

        Id_categories:
          data.Id_categories
            ? String(
                data.Id_categories,
              )
            : null,

        category:
          data.category
            ? {
                Id_categories:
                  data.category
                    .Id_categories
                    ? String(
                        data.category
                          .Id_categories,
                      )
                    : null,

                nom:
                  data.category.nom ||
                  "",
              }
            : null,
      };
    },
  );

  return {
    subCategories,

    pagination: {
      page: pageNumber,
      limit: limitNumber,
      total: count,
      totalPages:
        Math.ceil(
          count / limitNumber,
        ),
    },
  };
};

export const getAdminSubCategoryByIdService =
  async (id) => {
    const subCategoryId =
      String(id || "").trim();

    if (!subCategoryId) {
      const error = new Error(
        "Identifiant de sous-catégorie invalide.",
      );

      error.status = 400;

      throw error;
    }

    const subCategory =
      await SubCategory.findByPk(
        subCategoryId,
        {
          attributes: [
            "Id_subCategories",
            "nom",
            "Id_categories",
          ],

          include: [
            {
              model: Category,
              as: "category",

              attributes: [
                "Id_categories",
                "nom",
              ],
            },
          ],
        },
      );

    if (!subCategory) {
      return null;
    }

    const data =
      typeof subCategory.toJSON ===
      "function"
        ? subCategory.toJSON()
        : subCategory;

    return {
      Id_subCategories:
        String(
          data.Id_subCategories,
        ),

      nom: data.nom || "",

      Id_categories:
        String(
          data.Id_categories,
        ),

      category:
        data.category
          ? {
              Id_categories:
                String(
                  data.category
                    .Id_categories,
                ),

              nom:
                data.category.nom ||
                "",
            }
          : null,
    };
  };

export const createAdminSubCategoryService =
  async ({
    nom,
    Id_categories,
  }) => {
    const categoryId =
      String(
        Id_categories || "",
      ).trim();

    const cleanedName =
      nom?.trim();

    if (!cleanedName) {
      const error = new Error(
        "Le nom de la sous-catégorie est obligatoire.",
      );

      error.status = 400;

      throw error;
    }

    if (!categoryId) {
      const error = new Error(
        "La catégorie est obligatoire.",
      );

      error.status = 400;

      throw error;
    }

    const category =
      await Category.findByPk(
        categoryId,
      );

    if (!category) {
      const error = new Error(
        "La catégorie indiquée n'existe pas.",
      );

      error.status = 404;

      throw error;
    }

    const subCategory =
      await SubCategory.create({
        nom: cleanedName,
        Id_categories:
          categoryId,
      });

    return {
      Id_subCategories:
        String(
          subCategory.Id_subCategories,
        ),

      nom: subCategory.nom,

      Id_categories:
        String(
          subCategory.Id_categories,
        ),

      category: {
        Id_categories:
          String(
            category.Id_categories,
          ),

        nom: category.nom,
      },
    };
  };

export const updateAdminSubCategoryService =
  async (
    id,
    {
      nom,
      Id_categories,
    },
  ) => {
    const subCategoryId =
      String(id || "").trim();

    if (!subCategoryId) {
      const error = new Error(
        "Identifiant de sous-catégorie invalide.",
      );

      error.status = 400;

      throw error;
    }

    const subCategory =
      await SubCategory.findByPk(
        subCategoryId,
      );

    if (!subCategory) {
      return null;
    }

    const cleanedName =
      nom?.trim();

    if (!cleanedName) {
      const error = new Error(
        "Le nom de la sous-catégorie est obligatoire.",
      );

      error.status = 400;

      throw error;
    }

    const categoryId =
      String(
        Id_categories || "",
      ).trim();

    if (!categoryId) {
      const error = new Error(
        "La catégorie est obligatoire.",
      );

      error.status = 400;

      throw error;
    }

    const category =
      await Category.findByPk(
        categoryId,
      );

    if (!category) {
      const error = new Error(
        "La catégorie indiquée n'existe pas.",
      );

      error.status = 404;

      throw error;
    }

    await subCategory.update({
      nom: cleanedName,
      Id_categories:
        categoryId,
      updated_at: new Date(),
    });

    return {
      Id_subCategories:
        String(
          subCategory.Id_subCategories,
        ),

      nom: subCategory.nom,

      Id_categories:
        String(
          subCategory.Id_categories,
        ),

      category: {
        Id_categories:
          String(
            category.Id_categories,
          ),

        nom: category.nom,
      },
    };
  };

export const deleteAdminSubCategoryService =
  async (id) => {
    const subCategoryId =
      String(id || "").trim();

    if (!subCategoryId) {
      const error = new Error(
        "Identifiant de sous-catégorie invalide.",
      );

      error.status = 400;

      throw error;
    }

    const subCategory =
      await SubCategory.findByPk(
        subCategoryId,
      );

    if (!subCategory) {
      return false;
    }

    try {
      await subCategory.destroy();

      return true;
    } catch (error) {
      if (
        error.name ===
        "SequelizeForeignKeyConstraintError"
      ) {
        const customError =
          new Error(
            "Cette sous-catégorie ne peut pas être supprimée car elle possède encore des données associées.",
          );

        customError.status = 409;

        throw customError;
      }

      throw error;
    }
  };