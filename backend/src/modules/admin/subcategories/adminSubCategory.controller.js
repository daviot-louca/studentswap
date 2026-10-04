import {
  getAdminSubCategoriesService,
  getAdminSubCategoryByIdService,
  createAdminSubCategoryService,
  updateAdminSubCategoryService,
  deleteAdminSubCategoryService,
} from "./adminSubCategory.service.js";

export const getAdminSubCategoriesController =
  async (req, res) => {
    try {
      const result =
        await getAdminSubCategoriesService(
          req.query,
        );

      return res.status(200).json(result);
    } catch (error) {
      console.error(
        "Erreur getAdminSubCategoriesController :",
        error,
      );

      return res.status(
        error.status || 500,
      ).json({
        message:
          error.message ||
          "Erreur lors de la récupération des sous-catégories.",
      });
    }
  };

export const getAdminSubCategoryByIdController =
  async (req, res) => {
    try {
      const { id } = req.params;

      const subCategory =
        await getAdminSubCategoryByIdService(
          id,
        );

      if (!subCategory) {
        return res.status(404).json({
          message:
            "Sous-catégorie introuvable.",
        });
      }

      return res.status(200).json(
        subCategory,
      );
    } catch (error) {
      console.error(
        "Erreur getAdminSubCategoryByIdController :",
        error,
      );

      return res.status(
        error.status || 500,
      ).json({
        message:
          error.message ||
          "Erreur lors de la récupération de la sous-catégorie.",
      });
    }
  };

export const createAdminSubCategoryController =
  async (req, res) => {
    try {
      const subCategory =
        await createAdminSubCategoryService(
          req.body,
        );

      return res.status(201).json({
        message:
          "Sous-catégorie créée avec succès.",

        subCategory,
      });
    } catch (error) {
      console.error(
        "Erreur createAdminSubCategoryController :",
        error,
      );

      if (
        error.name ===
        "SequelizeUniqueConstraintError"
      ) {
        return res.status(409).json({
          message:
            "Cette sous-catégorie existe déjà dans cette catégorie.",
        });
      }

      return res.status(
        error.status || 500,
      ).json({
        message:
          error.message ||
          "Erreur lors de la création de la sous-catégorie.",
      });
    }
  };

export const updateAdminSubCategoryController =
  async (req, res) => {
    try {
      const { id } = req.params;

      const subCategory =
        await updateAdminSubCategoryService(
          id,
          req.body,
        );

      if (!subCategory) {
        return res.status(404).json({
          message:
            "Sous-catégorie introuvable.",
        });
      }

      return res.status(200).json({
        message:
          "Sous-catégorie modifiée avec succès.",

        subCategory,
      });
    } catch (error) {
      console.error(
        "Erreur updateAdminSubCategoryController :",
        error,
      );

      if (
        error.name ===
        "SequelizeUniqueConstraintError"
      ) {
        return res.status(409).json({
          message:
            "Cette sous-catégorie existe déjà dans cette catégorie.",
        });
      }

      return res.status(
        error.status || 500,
      ).json({
        message:
          error.message ||
          "Erreur lors de la modification de la sous-catégorie.",
      });
    }
  };

export const deleteAdminSubCategoryController =
  async (req, res) => {
    try {
      const { id } = req.params;

      const deleted =
        await deleteAdminSubCategoryService(
          id,
        );

      if (!deleted) {
        return res.status(404).json({
          message:
            "Sous-catégorie introuvable.",
        });
      }

      return res.status(200).json({
        message:
          "Sous-catégorie supprimée avec succès.",
      });
    } catch (error) {
      console.error(
        "Erreur deleteAdminSubCategoryController :",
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
            "Cette sous-catégorie ne peut pas être supprimée car elle possède encore des données associées.",
        });
      }

      return res.status(
        error.status || 500,
      ).json({
        message:
          error.message ||
          "Erreur lors de la suppression de la sous-catégorie.",
      });
    }
  };