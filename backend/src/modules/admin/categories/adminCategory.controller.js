import {
  getAdminCategoriesService,
  getAdminCategoryByIdService,
  createAdminCategoryService,
  updateAdminCategoryService,
  deleteAdminCategoryService,
} from "./adminCategory.service.js";

export const getAdminCategoriesController =
  async (req, res) => {
    try {
      const result =
        await getAdminCategoriesService(
          req.query,
        );

      return res.status(200).json(result);
    } catch (error) {
      console.error(
        "Erreur getAdminCategoriesController :",
        error,
      );

      return res.status(
        error.status || 500,
      ).json({
        message:
          error.message ||
          "Erreur lors de la récupération des catégories.",
      });
    }
  };

export const getAdminCategoryByIdController =
  async (req, res) => {
    try {
      const { id } = req.params;

      const category =
        await getAdminCategoryByIdService(id);

      if (!category) {
        return res.status(404).json({
          message:
            "Catégorie introuvable.",
        });
      }

      return res.status(200).json(category);
    } catch (error) {
      console.error(
        "Erreur getAdminCategoryByIdController :",
        error,
      );

      return res.status(
        error.status || 500,
      ).json({
        message:
          error.message ||
          "Erreur lors de la récupération de la catégorie.",
      });
    }
  };

export const createAdminCategoryController =
  async (req, res) => {
    try {
      const category =
        await createAdminCategoryService(
          req.body,
        );

      return res.status(201).json({
        message:
          "Catégorie créée avec succès.",

        category,
      });
    } catch (error) {
      console.error(
        "Erreur createAdminCategoryController :",
        error,
      );

      if (
        error.name ===
        "SequelizeUniqueConstraintError"
      ) {
        return res.status(409).json({
          message:
            "Une catégorie avec ce nom existe déjà.",
        });
      }

      return res.status(
        error.status || 500,
      ).json({
        message:
          error.message ||
          "Erreur lors de la création de la catégorie.",
      });
    }
  };

export const updateAdminCategoryController =
  async (req, res) => {
    try {
      const { id } = req.params;

      const category =
        await updateAdminCategoryService(
          id,
          req.body,
        );

      if (!category) {
        return res.status(404).json({
          message:
            "Catégorie introuvable.",
        });
      }

      return res.status(200).json({
        message:
          "Catégorie modifiée avec succès.",

        category,
      });
    } catch (error) {
      console.error(
        "Erreur updateAdminCategoryController :",
        error,
      );

      if (
        error.name ===
        "SequelizeUniqueConstraintError"
      ) {
        return res.status(409).json({
          message:
            "Une catégorie avec ce nom existe déjà.",
        });
      }

      return res.status(
        error.status || 500,
      ).json({
        message:
          error.message ||
          "Erreur lors de la modification de la catégorie.",
      });
    }
  };

export const deleteAdminCategoryController =
  async (req, res) => {
    try {
      const { id } = req.params;

      const deleted =
        await deleteAdminCategoryService(id);

      if (!deleted) {
        return res.status(404).json({
          message:
            "Catégorie introuvable.",
        });
      }

      return res.status(200).json({
        message:
          "Catégorie supprimée avec succès.",
      });
    } catch (error) {
      console.error(
        "Erreur deleteAdminCategoryController :",
        error,
      );

      if (
        error.status === 409 ||
        error.name ===
          "SequelizeForeignKeyConstraintError"
      ) {
        return res.status(409).json({
          message:
            error.message ||
            "Cette catégorie ne peut pas être supprimée car elle est utilisée par des sous-catégories ou des articles.",
        });
      }

      return res.status(
        error.status || 500,
      ).json({
        message:
          error.message ||
          "Erreur lors de la suppression de la catégorie.",
      });
    }
  };