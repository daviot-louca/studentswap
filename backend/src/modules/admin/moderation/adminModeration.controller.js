import {
  getAdminModerationService,
  getAdminModerationByIdService,
  resolveAdminModerationService,
  rejectAdminModerationService,
  moderateAdminModerationService,
  deleteReportedArticleService,
} from "./adminModeration.service.js";

export const getAdminModerationController = async (req, res) => {
  try {
    const result = await getAdminModerationService(req.query);

    return res.status(200).json(result);
  } catch (error) {
    console.error(
      "Erreur getAdminModerationController :",
      error
    );

    return res.status(500).json({
      message:
        "Erreur lors de la récupération de la modération.",
    });
  }
};

export const getAdminModerationByIdController = async (
  req,
  res
) => {
  try {
    const { id } = req.params;

    const report =
      await getAdminModerationByIdService(id);

    if (!report) {
      return res.status(404).json({
        message: "Signalement introuvable.",
      });
    }

    return res.status(200).json(report);
  } catch (error) {
    console.error(
      "Erreur getAdminModerationByIdController :",
      error
    );

    return res.status(500).json({
      message:
        "Erreur lors de la récupération du signalement.",
    });
  }
};

export const resolveAdminModerationController = async (
  req,
  res
) => {
  try {
    const { id } = req.params;

    const report =
      await resolveAdminModerationService(id);

    if (!report) {
      return res.status(404).json({
        message: "Signalement introuvable.",
      });
    }

    return res.status(200).json({
      message: "Signalement traité.",
      report,
    });
  } catch (error) {
    console.error(
      "Erreur resolveAdminModerationController :",
      error
    );

    return res.status(500).json({
      message:
        "Erreur lors du traitement du signalement.",
    });
  }
};

export const rejectAdminModerationController = async (
  req,
  res
) => {
  try {
    const { id } = req.params;

    const report =
      await rejectAdminModerationService(id);

    if (!report) {
      return res.status(404).json({
        message: "Signalement introuvable.",
      });
    }

    return res.status(200).json({
      message: "Signalement rejeté.",
      report,
    });
  } catch (error) {
    console.error(
      "Erreur rejectAdminModerationController :",
      error
    );

    return res.status(500).json({
      message:
        "Erreur lors du rejet du signalement.",
    });
  }
};

/**
 * Applique une vraie décision de modération.
 *
 * sanction :
 * - none
 * - warning
 * - suspension
 * - ban
 */
export const moderateAdminModerationController = async (
  req,
  res
) => {
  try {
    const { id } = req.params;

    const {
      userId,
      articleId,
      sanction = "none",
      suspensionDuration = null,
      reason = null,
    } = req.body;

    const result =
      await moderateAdminModerationService({
        reportId: id,
        userId,
        articleId,
        sanction,
        suspensionDuration,
        reason,
        adminId: req.user?.id || null,
      });

    return res.status(200).json({
      message:
        "Décision de modération appliquée avec succès.",
      report: result.report,
      user: result.user,
      action: result.action,
    });
  } catch (error) {
    console.error(
      "Erreur moderateAdminModerationController :",
      error
    );

    if (
      error.message ===
      "SIGNALMENT_NOT_FOUND"
    ) {
      return res.status(404).json({
        message: "Signalement introuvable.",
      });
    }

    if (
      error.message ===
      "USER_NOT_FOUND"
    ) {
      return res.status(404).json({
        message:
          "Utilisateur signalé introuvable.",
      });
    }

    if (
      error.message ===
      "INVALID_SANCTION"
    ) {
      return res.status(400).json({
        message:
          "Type de sanction invalide.",
      });
    }

    if (
      error.message ===
      "INVALID_SUSPENSION_DURATION"
    ) {
      return res.status(400).json({
        message:
          "La durée de suspension est invalide.",
      });
    }

    if (
      error.message ===
      "SUSPENDED_UNTIL_REQUIRED"
    ) {
      return res.status(400).json({
        message:
          "Une durée de suspension est requise.",
      });
    }

    return res.status(500).json({
      message:
        "Erreur lors de l'application de la décision de modération.",
    });
  }
};

export const deleteReportedArticleController = async (
  req,
  res
) => {
  try {
    const { id } = req.params;

    const deleted =
      await deleteReportedArticleService(id, req.body?.reason);

    if (!deleted) {
      return res.status(404).json({
        message: "Article introuvable.",
      });
    }

    return res.status(200).json({
      message:
        "Article supprimé avec succès.",
    });
  } catch (error) {
    console.error(
      "Erreur deleteReportedArticleController :",
      error
    );

    if (
      error.name ===
      "SequelizeForeignKeyConstraintError"
    ) {
      return res.status(409).json({
        message:
          "L'article ne peut pas être supprimé car il possède encore des données associées.",
      });
    }

    return res.status(500).json({
      message:
        "Erreur lors de la suppression de l'article.",
    });
  }
};