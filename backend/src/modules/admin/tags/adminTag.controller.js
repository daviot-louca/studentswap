import {
    getAdminTagsService,
    getAdminTagByIdService,
    createAdminTagService,
    updateAdminTagService,
    deleteAdminTagService,
  } from "./adminTag.service.js";
  
  export const getAdminTagsController = async (req, res) => {
    try {
      const result = await getAdminTagsService(req.query);
  
      return res.status(200).json(result);
    } catch (error) {
      console.error("Erreur getAdminTagsController :", error);
  
      return res.status(500).json({
        message: "Erreur lors de la récupération des tags.",
      });
    }
  };
  
  export const getAdminTagByIdController = async (req, res) => {
    try {
      const { id } = req.params;
  
      const tag = await getAdminTagByIdService(id);
  
      if (!tag) {
        return res.status(404).json({
          message: "Tag introuvable.",
        });
      }
  
      return res.status(200).json(tag);
    } catch (error) {
      console.error("Erreur getAdminTagByIdController :", error);
  
      return res.status(500).json({
        message: "Erreur lors de la récupération du tag.",
      });
    }
  };
  
  export const createAdminTagController = async (req, res) => {
    try {
      const tag = await createAdminTagService(req.body);
  
      return res.status(201).json({
        message: "Tag créé avec succès.",
        tag,
      });
    } catch (error) {
      console.error("Erreur createAdminTagController :", error);
  
      if (error.status) {
        return res.status(error.status).json({
          message: error.message,
        });
      }
  
      if (error.name === "SequelizeUniqueConstraintError") {
        return res.status(409).json({
          message: "Ce tag existe déjà.",
        });
      }
  
      return res.status(500).json({
        message: "Erreur lors de la création du tag.",
      });
    }
  };
  
  export const updateAdminTagController = async (req, res) => {
    try {
      const { id } = req.params;
  
      const tag = await updateAdminTagService(id, req.body);
  
      if (!tag) {
        return res.status(404).json({
          message: "Tag introuvable.",
        });
      }
  
      return res.status(200).json({
        message: "Tag modifié avec succès.",
        tag,
      });
    } catch (error) {
      console.error("Erreur updateAdminTagController :", error);
  
      if (error.status) {
        return res.status(error.status).json({
          message: error.message,
        });
      }
  
      if (error.name === "SequelizeUniqueConstraintError") {
        return res.status(409).json({
          message: "Ce tag existe déjà.",
        });
      }
  
      return res.status(500).json({
        message: "Erreur lors de la modification du tag.",
      });
    }
  };
  
  export const deleteAdminTagController = async (req, res) => {
    try {
      const { id } = req.params;
  
      const deleted = await deleteAdminTagService(id);
  
      if (!deleted) {
        return res.status(404).json({
          message: "Tag introuvable.",
        });
      }
  
      return res.status(200).json({
        message: "Tag supprimé avec succès.",
      });
    } catch (error) {
      console.error("Erreur deleteAdminTagController :", error);
  
      if (error.name === "SequelizeForeignKeyConstraintError") {
        return res.status(409).json({
          message:
            "Ce tag ne peut pas être supprimé car il est utilisé par des articles.",
        });
      }
  
      return res.status(500).json({
        message: "Erreur lors de la suppression du tag.",
      });
    }
  };