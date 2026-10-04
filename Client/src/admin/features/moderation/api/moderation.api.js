import api from "../../../client.api";

export const getAdminModeration = async (
  params = {}
) => {
  const response = await api.get(
    "/admin/moderation",
    {
      params,
    }
  );

  return response.data;
};

export const getAdminModerationById =
  async (id) => {
    const response = await api.get(
      `/admin/moderation/${id}`
    );

    return response.data;
  };

export const resolveAdminModeration =
  async (id) => {
    const response = await api.patch(
      `/admin/moderation/${id}/resolve`
    );

    return response.data;
  };

export const rejectAdminModeration =
  async (id) => {
    const response = await api.patch(
      `/admin/moderation/${id}/reject`
    );

    return response.data;
  };

/*
 * Applique une sanction.
 *
 * sanction :
 * - none
 * - warning
 * - suspension
 * - ban
 */
export const moderateAdminModeration =
  async ({
    reportId,
    userId,
    articleId,
    sanction = "none",
    suspensionDuration = null,
    reason = null,
  }) => {
    const response = await api.patch(
      `/admin/moderation/${reportId}/moderate`,
      {
        userId,
        articleId,
        sanction,
        suspensionDuration,
        reason,
      }
    );

    return response.data;
  };

export const deleteReportedArticle =
  async (id) => {
    const response = await api.delete(
      `/admin/moderation/articles/${id}`
    );

    return response.data;
  };

export default {
  getAdminModeration,
  getAdminModerationById,
  resolveAdminModeration,
  rejectAdminModeration,
  moderateAdminModeration,
  deleteReportedArticle,
};