import { Op } from "sequelize";

import Tag from "../../../models/Tag.js";
import SubCategory from "../../../models/SubCategory.js";
import Category from "../../../models/Category.js";

export const getAdminTagsService = async ({
  page = 1,
  limit = 20,
  search = "",
  subCategoryId,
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
   * UUID de la sous-catégorie.
   * On le conserve comme string.
   */
  if (
    subCategoryId !== undefined &&
    subCategoryId !== null &&
    subCategoryId !== ""
  ) {
    const parsedSubCategoryId =
      String(subCategoryId).trim();

    if (!parsedSubCategoryId) {
      const error = new Error(
        "Identifiant de sous-catégorie invalide.",
      );

      error.status = 400;

      throw error;
    }

    where.Id_subCategories =
      parsedSubCategoryId;
  }

  const { rows, count } =
    await Tag.findAndCountAll({
      where,

      limit: limitNumber,
      offset,

      order: [["nom", "ASC"]],

      include: [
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
              model: Category,
              as: "category",

              attributes: [
                "Id_categories",
                "nom",
              ],
            },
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
      totalPages:
        Math.ceil(
          count / limitNumber,
        ),
    },
  };
};

export const getAdminTagByIdService =
  async (id) => {
    const tagId =
      String(id || "").trim();

    if (!tagId) {
      return null;
    }

    return await Tag.findByPk(
      tagId,
      {
        include: [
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
                model: Category,
                as: "category",

                attributes: [
                  "Id_categories",
                  "nom",
                ],
              },
            ],
          },
        ],
      },
    );
  };

export const createAdminTagService =
  async ({
    nom,
    Id_subCategories,
  }) => {
    /*
     * UUID => string.
     */
    const subCategoryId =
      String(
        Id_subCategories || "",
      ).trim();

    if (!nom?.trim()) {
      const error = new Error(
        "Au moins un nom de tag est obligatoire.",
      );

      error.status = 400;

      throw error;
    }

    if (!subCategoryId) {
      const error = new Error(
        "La sous-catégorie est obligatoire.",
      );

      error.status = 400;

      throw error;
    }

    /*
     * Vérification de la sous-catégorie.
     */
    const subCategory =
      await SubCategory.findByPk(
        subCategoryId,
      );

    if (!subCategory) {
      const error = new Error(
        "La sous-catégorie indiquée n'existe pas.",
      );

      error.status = 404;

      throw error;
    }

    /*
     * Plusieurs tags peuvent être créés
     * en une seule requête.
     */
    const tags = nom
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean)
      .filter(
        (tag, index, array) =>
          array.findIndex(
            (value) =>
              value.toLowerCase() ===
              tag.toLowerCase(),
          ) === index,
      );

    if (tags.length === 0) {
      const error = new Error(
        "Au moins un nom de tag valide est obligatoire.",
      );

      error.status = 400;

      throw error;
    }

    /*
     * Tags déjà présents dans cette
     * sous-catégorie.
     */
    const existingTags =
      await Tag.findAll({
        where: {
          Id_subCategories:
            subCategoryId,

          nom: {
            [Op.in]: tags,
          },
        },

        attributes: [
          "Id_tags",
          "nom",
        ],
      });

    const existingNames =
      new Set(
        existingTags.map(
          (tag) =>
            tag.nom.toLowerCase(),
        ),
      );

    const tagsToCreate =
      tags.filter(
        (tag) =>
          !existingNames.has(
            tag.toLowerCase(),
          ),
      );

    if (
      tagsToCreate.length === 0
    ) {
      const error = new Error(
        "Tous ces tags existent déjà dans cette sous-catégorie.",
      );

      error.status = 409;

      throw error;
    }

    const createdTags =
      await Tag.bulkCreate(
        tagsToCreate.map(
          (tag) => ({
            nom: tag,

            /*
             * UUID conservé tel quel.
             */
            Id_subCategories:
              subCategoryId,
          }),
        ),
      );

    return createdTags;
  };

export const updateAdminTagService =
  async (
    id,
    {
      nom,
      Id_subCategories,
    },
  ) => {
    const tagId =
      String(id || "").trim();

    const tag =
      await Tag.findByPk(tagId);

    if (!tag) {
      return null;
    }

    const subCategoryId =
      String(
        Id_subCategories || "",
      ).trim();

    if (!nom?.trim()) {
      const error = new Error(
        "Le nom du tag est obligatoire.",
      );

      error.status = 400;

      throw error;
    }

    if (!subCategoryId) {
      const error = new Error(
        "La sous-catégorie est obligatoire.",
      );

      error.status = 400;

      throw error;
    }

    const subCategory =
      await SubCategory.findByPk(
        subCategoryId,
      );

    if (!subCategory) {
      const error = new Error(
        "La sous-catégorie indiquée n'existe pas.",
      );

      error.status = 404;

      throw error;
    }

    const cleanedName =
      nom.trim();

    const existingTag =
      await Tag.findOne({
        where: {
          Id_subCategories:
            subCategoryId,

          nom: {
            [Op.iLike]:
              cleanedName,
          },

          Id_tags: {
            [Op.ne]: tagId,
          },
        },
      });

    if (existingTag) {
      const error = new Error(
        "Ce tag existe déjà dans cette sous-catégorie.",
      );

      error.status = 409;

      throw error;
    }

    await tag.update({
      nom: cleanedName,

      Id_subCategories:
        subCategoryId,

      updated_at: new Date(),
    });

    return await getAdminTagByIdService(
      tagId,
    );
  };

export const deleteAdminTagService =
  async (id) => {
    const tagId =
      String(id || "").trim();

    if (!tagId) {
      return false;
    }

    const tag =
      await Tag.findByPk(tagId);

    if (!tag) {
      return false;
    }

    await tag.destroy();

    return true;
  };