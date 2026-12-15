import {
  getActivePointsSwapService,
  getPropositionRendezVousService,
  createRendezVousService,
  confirmRendezVousService,
  cancelRendezVousService,
  confirmMeetingRendezVousService,
  reportAbsenceService,
} from "./rendezVous.service.js";

const handleError = (res, error, label) => {
  const statusCode = Number.isInteger(error?.statusCode) ? error.statusCode : 500;

  if (statusCode >= 500) {
    console.error(`Erreur ${label} :`, error?.message || error);
  }

  return res.status(statusCode).json({
    success: false,
    error: statusCode >= 500 ? "Erreur interne du serveur." : error.message,
  });
};

export const getPointsSwap = async (req, res) => {
  try {
    const pointsSwap = await getActivePointsSwapService();

    return res.status(200).json({ success: true, pointsSwap });
  } catch (error) {
    return handleError(res, error, "liste points Swap");
  }
};

export const getPropositionRendezVous = async (req, res) => {
  try {
    const rendezVous = await getPropositionRendezVousService(req.params.id, req.user.id);

    return res.status(200).json({ success: true, rendezVous });
  } catch (error) {
    return handleError(res, error, "rendez-vous proposition");
  }
};

export const createRendezVous = async (req, res) => {
  try {
    const rendezVous = await createRendezVousService(req.user.id, req.body);

    return res.status(201).json({ success: true, rendezVous });
  } catch (error) {
    return handleError(res, error, "création rendez-vous");
  }
};

// Les actions sur un rendez-vous partagent la même forme de réponse
const action = (service, label) => async (req, res) => {
  try {
    const rendezVous = await service(req.params.id, req.user.id);

    return res.status(200).json({ success: true, rendezVous });
  } catch (error) {
    return handleError(res, error, label);
  }
};

export const confirmRendezVous = action(confirmRendezVousService, "confirmation rendez-vous");
export const cancelRendezVous = action(cancelRendezVousService, "annulation rendez-vous");
export const confirmMeetingRendezVous = action(confirmMeetingRendezVousService, "rencontre rendez-vous");
export const reportAbsence = action(reportAbsenceService, "absence rendez-vous");
