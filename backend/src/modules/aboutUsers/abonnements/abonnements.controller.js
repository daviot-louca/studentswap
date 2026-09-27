import {
  createAbonnement,
  deleteAbonnement,
  getAbonnementStatus,
} from "./abonnements.service.js";

export const abonnementStatus = async (req, res, next) => {
  try {
    const result = await getAbonnementStatus(
      req.user.id,
      req.params.userId,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const subscribe = async (req, res, next) => {
  try {
    const result = await createAbonnement(
      req.user.id,
      req.params.userId,
    );

    res.status(201).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const unsubscribe = async (req, res, next) => {
  try {
    const result = await deleteAbonnement(
      req.user.id,
      req.params.userId,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
