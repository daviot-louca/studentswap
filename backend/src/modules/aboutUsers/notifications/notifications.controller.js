import {
  getUserNotifications,
  getNotificationById,
  markNotificationAsRead,
  deleteNotification,
  markAllNotificationsAsRead,
  getUnreadCounts,
} from "./notifications.service.js";

/**
 * GET /api/notifications
 */
export const allNotifications = async (req, res, next) => {
  try {
    const result = await getUserNotifications(
      req.user.id,
      req.query,
    );

    return res.status(200).json({
      success: true,
      data: result.notifications,
      unreadCount: result.unreadCount,
    });
  } catch (error) {
    console.error(
      "Erreur récupération notifications :",
      error,
    );

    next(error);
  }
};

/**
 * GET /api/notifications/:id
 */
export const unreadCounts = async (req, res, next) => {
  try {
    const counts = await getUnreadCounts(req.user.id);

    return res.status(200).json({
      success: true,
      ...counts,
    });
  } catch (error) {
    console.error(
      "Erreur récupération compteurs non lus :",
      error,
    );

    next(error);
  }
};

export const notification = async (req, res, next) => {
  try {
    const result = await getNotificationById(
      req.params.id,
      req.user.id,
    );

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error(
      "Erreur récupération notification :",
      error,
    );

    next(error);
  }
};

/**
 * PATCH /api/notifications/:id/read
 */
export const readNotification = async (
  req,
  res,
  next,
) => {
  try {
    const result = await markNotificationAsRead(
      req.params.id,
      req.user.id,
    );

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error(
      "Erreur lecture notification :",
      error,
    );

    next(error);
  }
};

/**
 * PATCH /api/notifications/read-all
 */
export const readAllNotifications = async (
  req,
  res,
  next,
) => {
  try {
    const result = await markAllNotificationsAsRead(
      req.user.id,
    );

    return res.status(200).json({
      success: true,
      message:
        "Toutes les notifications ont été marquées comme lues.",
      updatedCount: result.updatedCount,
      unreadCount: 0,
    });
  } catch (error) {
    console.error(
      "Erreur lecture de toutes les notifications :",
      error,
    );

    next(error);
  }
};

/**
 * DELETE /api/notifications/:id
 */
export const removeNotification = async (
  req,
  res,
  next,
) => {
  try {
    await deleteNotification(
      req.params.id,
      req.user.id,
    );

    return res.status(200).json({
      success: true,
      message: "Notification supprimée.",
    });
  } catch (error) {
    console.error(
      "Erreur suppression notification :",
      error,
    );

    next(error);
  }
};