import AnalyticsEvent from "../../models/analytics.model.js";

export const createAnalyticsEvent = async (data) => {
  return AnalyticsEvent.create(data);
};

export const countEventsByType = async (where) => {
  return AnalyticsEvent.findAll({
    where,
  });
};