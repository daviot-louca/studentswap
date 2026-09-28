import { Op, fn, col, literal } from "sequelize";

import AnalyticsEvent from "./analytics.model.js";
import {
  ANALYTICS_EVENTS,
  ANALYTICS_EVENT_VALUES,
} from "./analytics.events.js";

export const trackEvent = async ({
  event,
  userId = null,
  articleId = null,
  metadata = {},
}) => {
  if (!ANALYTICS_EVENT_VALUES.includes(event)) {
    const error = new Error(
      `Événement analytics invalide : ${event}`
    );

    error.status = 400;

    throw error;
  }

  return await AnalyticsEvent.create({
    event,
    Id_users: userId,
    Id_articles: articleId,
    metadata,
  });
};

export const getAnalyticsOverviewService = async ({
  startDate,
  endDate,
} = {}) => {
  const where = {};

  if (startDate || endDate) {
    where.created_at = {};

    if (startDate) {
      where.created_at[Op.gte] = new Date(startDate);
    }

    if (endDate) {
      where.created_at[Op.lte] = new Date(endDate);
    }
  }

  const events = await AnalyticsEvent.findAll({
    where,
    attributes: [
      "event",
      [fn("COUNT", col("event")), "count"],
    ],
    group: ["event"],
    order: [[literal('"count"'), "DESC"]],
    raw: true,
  });

  return events;
};

export const getAnalyticsActivityService = async ({
  startDate,
  endDate,
} = {}) => {
  const where = {};

  if (startDate || endDate) {
    where.created_at = {};

    if (startDate) {
      where.created_at[Op.gte] = new Date(startDate);
    }

    if (endDate) {
      where.created_at[Op.lte] = new Date(endDate);
    }
  }

  return await AnalyticsEvent.findAll({
    where,
    attributes: [
      [
        fn("DATE", col("created_at")),
        "date",
      ],
      "event",
      [
        fn("COUNT", col("event")),
        "count",
      ],
    ],
    group: [
      literal('DATE("created_at")'),
      "event",
    ],
    order: [
      [
        literal('DATE("created_at")'),
        "ASC",
      ],
    ],
    raw: true,
  });
};

export const getAnalyticsUsersService = async ({
  startDate,
  endDate,
} = {}) => {
  const where = {
    event: {
      [Op.in]: [
        ANALYTICS_EVENTS.USER_REGISTERED,
        ANALYTICS_EVENTS.USER_LOGIN,
      ],
    },
  };

  if (startDate || endDate) {
    where.created_at = {};

    if (startDate) {
      where.created_at[Op.gte] = new Date(startDate);
    }

    if (endDate) {
      where.created_at[Op.lte] = new Date(endDate);
    }
  }

  return await AnalyticsEvent.findAll({
    where,
    attributes: [
      [
        fn("DATE", col("created_at")),
        "date",
      ],
      "event",
      [
        fn("COUNT", col("event")),
        "count",
      ],
    ],
    group: [
      literal('DATE("created_at")'),
      "event",
    ],
    order: [
      [
        literal('DATE("created_at")'),
        "ASC",
      ],
    ],
    raw: true,
  });
};

export const getAnalyticsArticlesService = async ({
  startDate,
  endDate,
} = {}) => {
  const where = {
    event: {
      [Op.in]: [
        ANALYTICS_EVENTS.ARTICLE_CREATED,
        ANALYTICS_EVENTS.ARTICLE_VIEWED,
        ANALYTICS_EVENTS.ARTICLE_FAVORITED,
      ],
    },
  };

  if (startDate || endDate) {
    where.created_at = {};

    if (startDate) {
      where.created_at[Op.gte] = new Date(startDate);
    }

    if (endDate) {
      where.created_at[Op.lte] = new Date(endDate);
    }
  }

  return await AnalyticsEvent.findAll({
    where,
    attributes: [
      [
        fn("DATE", col("created_at")),
        "date",
      ],
      "event",
      [
        fn("COUNT", col("event")),
        "count",
      ],
    ],
    group: [
      literal('DATE("created_at")'),
      "event",
    ],
    order: [
      [
        literal('DATE("created_at")'),
        "ASC",
      ],
    ],
    raw: true,
  });
};

export const getAnalyticsSwipesService = async ({
  startDate,
  endDate,
} = {}) => {
  const where = {
    event: {
      [Op.in]: [
        ANALYTICS_EVENTS.SWIPE_LEFT,
        ANALYTICS_EVENTS.SWIPE_RIGHT,
      ],
    },
  };

  if (startDate || endDate) {
    where.created_at = {};

    if (startDate) {
      where.created_at[Op.gte] = new Date(startDate);
    }

    if (endDate) {
      where.created_at[Op.lte] = new Date(endDate);
    }
  }

  return await AnalyticsEvent.findAll({
    where,
    attributes: [
      "event",
      [
        fn("COUNT", col("event")),
        "count",
      ],
    ],
    group: ["event"],
    raw: true,
  });
};

export const getAnalyticsPropositionsService = async ({
  startDate,
  endDate,
} = {}) => {
  const where = {
    event: {
      [Op.in]: [
        ANALYTICS_EVENTS.PROPOSAL_CREATED,
        ANALYTICS_EVENTS.PROPOSAL_ACCEPTED,
        ANALYTICS_EVENTS.PROPOSAL_REFUSED,
      ],
    },
  };

  if (startDate || endDate) {
    where.created_at = {};

    if (startDate) {
      where.created_at[Op.gte] = new Date(startDate);
    }

    if (endDate) {
      where.created_at[Op.lte] = new Date(endDate);
    }
  }

  return await AnalyticsEvent.findAll({
    where,
    attributes: [
      "event",
      [
        fn("COUNT", col("event")),
        "count",
      ],
    ],
    group: ["event"],
    raw: true,
  });
};

export const getAnalyticsReportsService = async ({
  startDate,
  endDate,
} = {}) => {
  const where = {
    event: {
      [Op.in]: [
        ANALYTICS_EVENTS.REPORT_CREATED,
        ANALYTICS_EVENTS.REPORT_RESOLVED,
        ANALYTICS_EVENTS.REPORT_REJECTED,
      ],
    },
  };

  if (startDate || endDate) {
    where.created_at = {};

    if (startDate) {
      where.created_at[Op.gte] = new Date(startDate);
    }

    if (endDate) {
      where.created_at[Op.lte] = new Date(endDate);
    }
  }

  return await AnalyticsEvent.findAll({
    where,
    attributes: [
      "event",
      [
        fn("COUNT", col("event")),
        "count",
      ],
    ],
    group: ["event"],
    raw: true,
  });
};