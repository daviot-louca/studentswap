import {
    getAdminReportsService,
    getAdminReportByIdService,
    updateAdminReportService,
    deleteAdminReportService,
  } from "./adminReport.service.js";
  
  export const getAdminReportsController = async (req, res) => {
    try {
      const result = await getAdminReportsService(req.query);
  
      return res.status(200).json(result);
    } catch (error) {
      console.error("Erreur getAdminReportsController :", error);
  
      return res.status(500).json({
        message: "Erreur lors de la récupération des signalements.",
      });
    }
  };
  
  export const getAdminReportByIdController = async (req, res) => {
    try {
      const { id } = req.params;
  
      const report = await getAdminReportByIdService(id);
  
      if (!report) {
        return res.status(404).json({
          message: "Signalement introuvable.",
        });
      }
  
      return res.status(200).json(report);
    } catch (error) {
      console.error("Erreur getAdminReportByIdController :", error);
  
      return res.status(500).json({
        message: "Erreur lors de la récupération du signalement.",
      });
    }
  };
  
  export const updateAdminReportController = async (req, res) => {
    try {
      const { id } = req.params;
  
      const report = await updateAdminReportService(id, req.body);
  
      if (!report) {
        return res.status(404).json({
          message: "Signalement introuvable.",
        });
      }
  
      return res.status(200).json({
        message: "Signalement modifié avec succès.",
        report,
      });
    } catch (error) {
      console.error("Erreur updateAdminReportController :", error);
  
      return res.status(500).json({
        message: "Erreur lors de la modification du signalement.",
      });
    }
  };
  
  export const deleteAdminReportController = async (req, res) => {
    try {
      const { id } = req.params;
  
      const deleted = await deleteAdminReportService(id);
  
      if (!deleted) {
        return res.status(404).json({
          message: "Signalement introuvable.",
        });
      }
  
      return res.status(200).json({
        message: "Signalement supprimé avec succès.",
      });
    } catch (error) {
      console.error("Erreur deleteAdminReportController :", error);
  
      return res.status(500).json({
        message: "Erreur lors de la suppression du signalement.",
      });
    }
  };