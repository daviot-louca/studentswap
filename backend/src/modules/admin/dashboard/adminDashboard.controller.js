
import {
    getAdminDashboardService,
  } from "./adminDashboard.service.js";
  
  export const getAdminDashboardController = async (req, res) => {
    try {
      const dashboard = await getAdminDashboardService();
  
      return res.status(200).json(dashboard);
    } catch (error) {
      console.error(
        "Erreur getAdminDashboardController :",
        error
      );
  
      return res.status(500).json({
        message: "Erreur lors de la récupération du dashboard.",
      });
    }
  };