import {
    getAnalyticsOverviewService,
    getAnalyticsActivityService,
    getAnalyticsUsersService,
    getAnalyticsArticlesService,
    getAnalyticsSwipesService,
    getAnalyticsPropositionsService,
    getAnalyticsReportsService,
  } from "./analytics.service.js";
  
  export const getAnalyticsOverviewController = async (
    req,
    res
  ) => {
    try {
      const data =
        await getAnalyticsOverviewService(req.query);
  
      return res.status(200).json(data);
    } catch (error) {
      console.error(
        "Erreur analytics overview :",
        error
      );
  
      return res.status(500).json({
        message:
          "Erreur lors de la récupération des analytics.",
      });
    }
  };
  
  export const getAnalyticsActivityController = async (
    req,
    res
  ) => {
    try {
      const data =
        await getAnalyticsActivityService(req.query);
  
      return res.status(200).json(data);
    } catch (error) {
      console.error(
        "Erreur analytics activity :",
        error
      );
  
      return res.status(500).json({
        message:
          "Erreur lors de la récupération de l'activité.",
      });
    }
  };
  
  export const getAnalyticsUsersController = async (
    req,
    res
  ) => {
    try {
      const data =
        await getAnalyticsUsersService(req.query);
  
      return res.status(200).json(data);
    } catch (error) {
      console.error(
        "Erreur analytics users :",
        error
      );
  
      return res.status(500).json({
        message:
          "Erreur lors de la récupération des analytics utilisateurs.",
      });
    }
  };
  
  export const getAnalyticsArticlesController = async (
    req,
    res
  ) => {
    try {
      const data =
        await getAnalyticsArticlesService(req.query);
  
      return res.status(200).json(data);
    } catch (error) {
      console.error(
        "Erreur analytics articles :",
        error
      );
  
      return res.status(500).json({
        message:
          "Erreur lors de la récupération des analytics articles.",
      });
    }
  };
  
  export const getAnalyticsSwipesController = async (
    req,
    res
  ) => {
    try {
      const data =
        await getAnalyticsSwipesService(req.query);
  
      return res.status(200).json(data);
    } catch (error) {
      console.error(
        "Erreur analytics swipes :",
        error
      );
  
      return res.status(500).json({
        message:
          "Erreur lors de la récupération des analytics swipes.",
      });
    }
  };
  
  export const getAnalyticsPropositionsController =
    async (req, res) => {
      try {
        const data =
          await getAnalyticsPropositionsService(
            req.query
          );
  
        return res.status(200).json(data);
      } catch (error) {
        console.error(
          "Erreur analytics propositions :",
          error
        );
  
        return res.status(500).json({
          message:
            "Erreur lors de la récupération des analytics propositions.",
        });
      }
    };
  
  export const getAnalyticsReportsController = async (
    req,
    res
  ) => {
    try {
      const data =
        await getAnalyticsReportsService(req.query);
  
      return res.status(200).json(data);
    } catch (error) {
      console.error(
        "Erreur analytics reports :",
        error
      );
  
      return res.status(500).json({
        message:
          "Erreur lors de la récupération des analytics signalements.",
      });
    }
  };