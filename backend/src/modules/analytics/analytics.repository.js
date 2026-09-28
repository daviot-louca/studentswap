import AnalyticsEvent from "./analytics.model.js";

export const createAnalyticsEvent = async (data) => {
  return await AnalyticsEvent.create(data);
};

export const countEventsByType = async (where) => {
  return await AnalyticsEvent.findAll({
    where,
  });
};