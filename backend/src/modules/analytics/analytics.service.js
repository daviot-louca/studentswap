import { Op, fn, col, literal } from "sequelize";

import User from "../../models/User.js";
import Article from "../../models/Article.js";
import AnalyticsEvent from "../../models/analytics.model.js";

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
      `Événement analytics invalide : ${event}`,
    );

    error.status = 400;
    throw error;
  }

  return AnalyticsEvent.create({
    event,
    Id_users: userId,
    Id_articles: articleId,
    metadata,
  });
};

const buildDateWhere = ({ startDate, endDate } = {}) => {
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

  return where;
};

const getPeriodBounds = ({ startDate, endDate } = {}) => {
  const now = new Date();

  const start = startDate
    ? new Date(startDate)
    : new Date(
        now.getTime() -
          30 * 24 * 60 * 60 * 1000,
      );

  const end = endDate
    ? new Date(endDate)
    : now;

  return {
    start,
    end,
  };
};

export const getAnalyticsOverviewService = async ({
  startDate,
  endDate,
} = {}) => {
  const period = getPeriodBounds({
    startDate,
    endDate,
  });

  const eventWhere = buildDateWhere({
    startDate: period.start,
    endDate: period.end,
  });

  const [
    totalUsers,
    newUsers,
    totalArticles,
    totalEvents,
    swipeResults,
    proposalResults,
    reportResults,
  ] = await Promise.all([
    User.count(),

    User.count({
      where: {
        created_at: {
          [Op.gte]: period.start,
          [Op.lte]: period.end,
        },
      },
    }),

    Article.count(),

    AnalyticsEvent.count({
      where: eventWhere,
    }),

    AnalyticsEvent.findAll({
      where: {
        ...eventWhere,
        event: {
          [Op.in]: [
            ANALYTICS_EVENTS.SWIPE_LEFT,
            ANALYTICS_EVENTS.SWIPE_RIGHT,
          ],
        },
      },
      attributes: [
        "event",
        [fn("COUNT", col("event")), "count"],
      ],
      group: ["event"],
      raw: true,
    }),

    AnalyticsEvent.findAll({
      where: {
        ...eventWhere,
        event: {
          [Op.in]: [
            ANALYTICS_EVENTS.PROPOSAL_CREATED,
            ANALYTICS_EVENTS.PROPOSAL_ACCEPTED,
            ANALYTICS_EVENTS.PROPOSAL_REFUSED,
          ],
        },
      },
      attributes: [
        "event",
        [fn("COUNT", col("event")), "count"],
      ],
      group: ["event"],
      raw: true,
    }),

    AnalyticsEvent.findAll({
      where: {
        ...eventWhere,
        event: {
          [Op.in]: [
            ANALYTICS_EVENTS.REPORT_CREATED,
            ANALYTICS_EVENTS.REPORT_RESOLVED,
            ANALYTICS_EVENTS.REPORT_REJECTED,
          ],
        },
      },
      attributes: [
        "event",
        [fn("COUNT", col("event")), "count"],
      ],
      group: ["event"],
      raw: true,
    }),
  ]);

  const swipes = {
    left: 0,
    right: 0,
  };

  for (const row of swipeResults) {
    const count = Number(row.count) || 0;

    if (
      row.event ===
      ANALYTICS_EVENTS.SWIPE_LEFT
    ) {
      swipes.left = count;
    }

    if (
      row.event ===
      ANALYTICS_EVENTS.SWIPE_RIGHT
    ) {
      swipes.right = count;
    }
  }

  const proposals = {
    created: 0,
    accepted: 0,
    refused: 0,
  };

  for (const row of proposalResults) {
    const count = Number(row.count) || 0;

    if (
      row.event ===
      ANALYTICS_EVENTS.PROPOSAL_CREATED
    ) {
      proposals.created = count;
    }

    if (
      row.event ===
      ANALYTICS_EVENTS.PROPOSAL_ACCEPTED
    ) {
      proposals.accepted = count;
    }

    if (
      row.event ===
      ANALYTICS_EVENTS.PROPOSAL_REFUSED
    ) {
      proposals.refused = count;
    }
  }

  const reports = {
    created: 0,
    resolved: 0,
    rejected: 0,
  };

  for (const row of reportResults) {
    const count = Number(row.count) || 0;

    if (
      row.event ===
      ANALYTICS_EVENTS.REPORT_CREATED
    ) {
      reports.created = count;
    }

    if (
      row.event ===
      ANALYTICS_EVENTS.REPORT_RESOLVED
    ) {
      reports.resolved = count;
    }

    if (
      row.event ===
      ANALYTICS_EVENTS.REPORT_REJECTED
    ) {
      reports.rejected = count;
    }
  }

  const activeUsers = await AnalyticsEvent.findAll({
    where: {
      ...eventWhere,
      Id_users: {
        [Op.ne]: null,
      },
      event: {
        [Op.in]: [
          ANALYTICS_EVENTS.USER_LOGIN,
          ANALYTICS_EVENTS.SWIPE_LEFT,
          ANALYTICS_EVENTS.SWIPE_RIGHT,
          ANALYTICS_EVENTS.ARTICLE_FAVORITED,
          ANALYTICS_EVENTS.PROPOSAL_CREATED,
          ANALYTICS_EVENTS.CONVERSATION_CREATED,
          ANALYTICS_EVENTS.MESSAGE_SENT,
        ],
      },
    },

    attributes: [
      [
        fn(
          "DISTINCT",
          col("Id_users"),
        ),
        "Id_users",
      ],
    ],

    raw: true,
  });

  return {
    users: totalUsers,

    newUsers,

    activeUsers: activeUsers.length,

    articles: totalArticles,

    events: totalEvents,

    swipes: {
      left: swipes.left,
      right: swipes.right,
      total:
        swipes.left +
        swipes.right,
    },

    proposals: {
      created: proposals.created,
      accepted: proposals.accepted,
      refused: proposals.refused,
      total:
        proposals.created +
        proposals.accepted +
        proposals.refused,
    },

    reports: {
      created: reports.created,
      resolved: reports.resolved,
      rejected: reports.rejected,
      total:
        reports.created +
        reports.resolved +
        reports.rejected,
    },
  };
};

export const getAnalyticsActivityService = async ({
  startDate,
  endDate,
} = {}) => {
  const where = buildDateWhere({
    startDate,
    endDate,
  });

  return AnalyticsEvent.findAll({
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
      literal(
        'DATE("created_at")',
      ),
      "event",
    ],

    order: [
      [
        literal(
          'DATE("created_at")',
        ),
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

    ...buildDateWhere({
      startDate,
      endDate,
    }),
  };

  return AnalyticsEvent.findAll({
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
      literal(
        'DATE("created_at")',
      ),
      "event",
    ],

    order: [
      [
        literal(
          'DATE("created_at")',
        ),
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

    ...buildDateWhere({
      startDate,
      endDate,
    }),
  };

  return AnalyticsEvent.findAll({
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
      literal(
        'DATE("created_at")',
      ),
      "event",
    ],

    order: [
      [
        literal(
          'DATE("created_at")',
        ),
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

    ...buildDateWhere({
      startDate,
      endDate,
    }),
  };

  const results =
    await AnalyticsEvent.findAll({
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

  let left = 0;
  let right = 0;

  for (const result of results) {
    const count =
      Number(result.count) || 0;

    if (
      result.event ===
      ANALYTICS_EVENTS.SWIPE_LEFT
    ) {
      left = count;
    }

    if (
      result.event ===
      ANALYTICS_EVENTS.SWIPE_RIGHT
    ) {
      right = count;
    }
  }

  return {
    left,
    right,
    total: left + right,
  };
};

export const getAnalyticsPropositionsService =
  async ({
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

      ...buildDateWhere({
        startDate,
        endDate,
      }),
    };

    const results =
      await AnalyticsEvent.findAll({
        where,

        attributes: [
          "event",

          [
            fn(
              "COUNT",
              col("event"),
            ),
            "count",
          ],
        ],

        group: ["event"],

        raw: true,
      });

    let created = 0;
    let accepted = 0;
    let refused = 0;

    for (const result of results) {
      const count =
        Number(result.count) || 0;

      if (
        result.event ===
        ANALYTICS_EVENTS.PROPOSAL_CREATED
      ) {
        created = count;
      }

      if (
        result.event ===
        ANALYTICS_EVENTS.PROPOSAL_ACCEPTED
      ) {
        accepted = count;
      }

      if (
        result.event ===
        ANALYTICS_EVENTS.PROPOSAL_REFUSED
      ) {
        refused = count;
      }
    }

    return {
      created,
      accepted,
      refused,
      total:
        created +
        accepted +
        refused,
    };
  };

export const getAnalyticsReportsService =
  async ({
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

      ...buildDateWhere({
        startDate,
        endDate,
      }),
    };

    const results =
      await AnalyticsEvent.findAll({
        where,

        attributes: [
          "event",

          [
            fn(
              "COUNT",
              col("event"),
            ),
            "count",
          ],
        ],

        group: ["event"],

        raw: true,
      });

    let created = 0;
    let resolved = 0;
    let rejected = 0;

    for (const result of results) {
      const count =
        Number(result.count) || 0;

      if (
        result.event ===
        ANALYTICS_EVENTS.REPORT_CREATED
      ) {
        created = count;
      }

      if (
        result.event ===
        ANALYTICS_EVENTS.REPORT_RESOLVED
      ) {
        resolved = count;
      }

      if (
        result.event ===
        ANALYTICS_EVENTS.REPORT_REJECTED
      ) {
        rejected = count;
      }
    }

    return {
      created,
      resolved,
      rejected,
      total:
        created +
        resolved +
        rejected,
    };
  };