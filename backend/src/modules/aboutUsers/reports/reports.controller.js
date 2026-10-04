import {
  getAllReports,
  getReportById,
  getMyReports,
  createReport,
  createUserReport,
  deleteReport,
} from "./reports.service.js";

export const createNewUserReport = async (
  req,
  res,
  next,
) => {
  try {
    const result = await createUserReport(
      req.user.id,
      req.body.Id_user_signale,
      req.body.motif,
      req.body.description,
    );

    return res.status(201).json({
      success: true,
      message: "Signalement utilisateur créé.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const myReports = async (
  req,
  res,
  next,
) => {
  try {
    const reports = await getMyReports(
      req.user.id,
    );

    return res.status(200).json({
      success: true,
      data: reports,
    });
  } catch (error) {
    next(error);
  }
};

export const allReports = async (
  req,
  res,
  next,
) => {
  try {
    const reports = await getAllReports();

    return res.status(200).json({
      success: true,
      data: reports,
    });
  } catch (error) {
    next(error);
  }
};

export const report = async (
  req,
  res,
  next,
) => {
  try {
    const result = await getReportById(
      req.params.id,
    );

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const createNewReport = async (
  req,
  res,
  next,
) => {
  try {
    const result = await createReport(
      req.user.id,
      req.body.Id_articles,
      req.body.motif,
    );

    return res.status(201).json({
      success: true,
      message: "Signalement créé.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const removeReport = async (
  req,
  res,
  next,
) => {
  try {
    await deleteReport(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Signalement supprimé.",
    });
  } catch (error) {
    next(error);
  }
};

export const removeMyReport = async (
  req,
  res,
  next,
) => {
  try {
    await deleteReport(
      req.params.id,
      req.user.id,
    );

    return res.status(200).json({
      success: true,
      message: "Signalement supprimé.",
    });
  } catch (error) {
    next(error);
  }
};