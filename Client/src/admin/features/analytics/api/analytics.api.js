import api from "../../../client.api";

export const getAnalyticsOverview = async (params = {}) => {
  const response = await api.get("/admin/analytics/overview", {
    params,
  });

  return response.data;
};

export const getAnalyticsActivity = async (params = {}) => {
  const response = await api.get("/admin/analytics/activity", {
    params,
  });

  return response.data;
};

export const getAnalyticsUsers = async (params = {}) => {
  const response = await api.get("/admin/analytics/users", {
    params,
  });

  return response.data;
};

export const getAnalyticsArticles = async (params = {}) => {
  const response = await api.get("/admin/analytics/articles", {
    params,
  });

  return response.data;
};

export const getAnalyticsSwipes = async (params = {}) => {
  const response = await api.get("/admin/analytics/swipes", {
    params,
  });

  return response.data;
};

export const getAnalyticsPropositions = async (params = {}) => {
  const response = await api.get("/admin/analytics/propositions", {
    params,
  });

  return response.data;
};

export const getAnalyticsReports = async (params = {}) => {
  const response = await api.get("/admin/analytics/reports", {
    params,
  });

  return response.data;
};

export default {
  getAnalyticsOverview,
  getAnalyticsActivity,
  getAnalyticsUsers,
  getAnalyticsArticles,
  getAnalyticsSwipes,
  getAnalyticsPropositions,
  getAnalyticsReports,
};
export const getAnalyticsInsights = async (params = {}) => {
  const response = await api.get("/admin/analytics/insights", {
    params,
  });

  return response.data;
};
