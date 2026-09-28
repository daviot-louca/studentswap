import {
    getAdminArticlesService,
    getAdminArticleByIdService,
    updateAdminArticleService,
    deleteAdminArticleService,
  } from "./adminArticle.service.js";
  
  export const getAdminArticlesController = async (req, res) => {
    try {
      const result = await getAdminArticlesService(req.query);
  
      return res.status(200).json(result);
    } catch (error) {
      console.error("Erreur getAdminArticlesController :", error);
  
      return res.status(500).json({
        message: "Erreur lors de la récupération des articles.",
      });
    }
  };
  
  export const getAdminArticleByIdController = async (req, res) => {
    try {
      const { id } = req.params;
  
      const article = await getAdminArticleByIdService(id);
  
      if (!article) {
        return res.status(404).json({
          message: "Article introuvable.",
        });
      }
  
      return res.status(200).json(article);
    } catch (error) {
      console.error("Erreur getAdminArticleByIdController :", error);
  
      return res.status(500).json({
        message: "Erreur lors de la récupération de l'article.",
      });
    }
  };
  
  export const updateAdminArticleController = async (req, res) => {
    try {
      const { id } = req.params;
  
      const article = await updateAdminArticleService(id, req.body);
  
      if (!article) {
        return res.status(404).json({
          message: "Article introuvable.",
        });
      }
  
      return res.status(200).json({
        message: "Article modifié avec succès.",
        article,
      });
    } catch (error) {
      console.error("Erreur updateAdminArticleController :", error);
  
      return res.status(500).json({
        message: "Erreur lors de la modification de l'article.",
      });
    }
  };
  
  export const deleteAdminArticleController = async (req, res) => {
    try {
      const { id } = req.params;
  
      const deleted = await deleteAdminArticleService(id);
  
      if (!deleted) {
        return res.status(404).json({
          message: "Article introuvable.",
        });
      }
  
      return res.status(200).json({
        message: "Article supprimé avec succès.",
      });
    } catch (error) {
      console.error("Erreur deleteAdminArticleController :", error);
  
      return res.status(500).json({
        message: "Erreur lors de la suppression de l'article.",
      });
    }
  };