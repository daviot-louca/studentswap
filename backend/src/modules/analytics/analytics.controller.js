import { getAnalyticsInsightsService } from "./insights.service.js";
import {
  getAnalyticsOverviewService,
  getAnalyticsActivityService,
  getAnalyticsUsersService,
  getAnalyticsArticlesService,
  getAnalyticsSwipesService,
  getAnalyticsPropositionsService,
  getAnalyticsReportsService,
} from "./analytics.service.js";

const sendAnalyticsError = (
  res,
  error,
  context,
) => {
  console.error(
    `Erreur analytics ${context} :`,
    error,
  );

  return res
    .status(
      error.status ||
        error.statusCode ||
        500,
    )
    .json({
      success: false,
      message:
        error.message ||
        "Erreur lors de la récupération des analytics.",
    });
};

export const getAnalyticsOverviewController =
  async (req, res) => {
    try {
      const data =
        await getAnalyticsOverviewService(
          req.query,
        );

      return res.status(200).json({
        success: true,
        data,
      });
    } catch (error) {
      return sendAnalyticsError(
        res,
        error,
        "overview",
      );
    }
  };

export const getAnalyticsActivityController =
  async (req, res) => {
    try {
      const data =
        await getAnalyticsActivityService(
          req.query,
        );

      return res.status(200).json({
        success: true,
        data,
      });
    } catch (error) {
      return sendAnalyticsError(
        res,
        error,
        "activity",
      );
    }
  };

export const getAnalyticsUsersController =
  async (req, res) => {
    try {
      const data =
        await getAnalyticsUsersService(
          req.query,
        );

      return res.status(200).json({
        success: true,
        data,
      });
    } catch (error) {
      return sendAnalyticsError(
        res,
        error,
        "users",
      );
    }
  };

export const getAnalyticsArticlesController =
  async (req, res) => {
    try {
      const data =
        await getAnalyticsArticlesService(
          req.query,
        );

      return res.status(200).json({
        success: true,
        data,
      });
    } catch (error) {
      return sendAnalyticsError(
        res,
        error,
        "articles",
      );
    }
  };

export const getAnalyticsSwipesController =
  async (req, res) => {
    try {
      const data =
        await getAnalyticsSwipesService(
          req.query,
        );

      return res.status(200).json({
        success: true,
        data,
      });
    } catch (error) {
      return sendAnalyticsError(
        res,
        error,
        "swipes",
      );
    }
  };

export const getAnalyticsPropositionsController =
  async (req, res) => {
    try {
      const data =
        await getAnalyticsPropositionsService(
          req.query,
        );

      return res.status(200).json({
        success: true,
        data,
      });
    } catch (error) {
      return sendAnalyticsError(
        res,
        error,
        "propositions",
      );
    }
  };

export const getAnalyticsReportsController =
  async (req, res) => {
    try {
      const data =
        await getAnalyticsReportsService(
          req.query,
        );

      return res.status(200).json({
        success: true,
        data,
      });
    } catch (error) {
      return sendAnalyticsError(
        res,
        error,
        "reports",
      );
    }
  };
export const getAnalyticsInsightsController = async (req, res) => {
  try {
    const data = await getAnalyticsInsightsService(req.query);

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    return sendAnalyticsError(res, error, "insights");
  }
};
