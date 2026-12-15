import {
  createAbonnement,
  deleteAbonnement,
  getAbonnementStatus,
  getMyAbonnements,
} from "./abonnements.service.js";

export const myAbonnements = async (req, res, next) => {
  try {
    const users = await getMyAbonnements(req.user.id);

    res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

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
