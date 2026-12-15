import {
  getAdminPointsSwapService,
  createAdminPointSwapService,
  updateAdminPointSwapService,
  deleteAdminPointSwapService,
} from "./adminPointSwap.service.js";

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

export const getAdminPointsSwapController = async (req, res) => {
  try {
    const pointsSwap = await getAdminPointsSwapService();

    return res.status(200).json({ success: true, pointsSwap });
  } catch (error) {
    return handleError(res, error, "liste points Swap admin");
  }
};

export const createAdminPointSwapController = async (req, res) => {
  try {
    const pointSwap = await createAdminPointSwapService(req.body);

    return res.status(201).json({ success: true, pointSwap });
  } catch (error) {
    return handleError(res, error, "création point Swap");
  }
};

export const updateAdminPointSwapController = async (req, res) => {
  try {
    const pointSwap = await updateAdminPointSwapService(req.params.id, req.body);

    return res.status(200).json({ success: true, pointSwap });
  } catch (error) {
    return handleError(res, error, "modification point Swap");
  }
};

export const deleteAdminPointSwapController = async (req, res) => {
  try {
    const result = await deleteAdminPointSwapService(req.params.id);

    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    return handleError(res, error, "suppression point Swap");
  }
};
