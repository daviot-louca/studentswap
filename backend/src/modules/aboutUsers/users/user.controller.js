import {
  getUserByIdService,
  getMyProfileService,
  exportMyDataService,
  getPublicUserProfileService,
  modifierProfilService,
  supprimerCompteService,
  getUsersService,
  searchUsersService,
  updateMyLocationService,
  deleteMyLocationService,
} from "./user.service.js";
import { clearAuthCookie } from "../../../utils/authCookie.js";

export const exportMyDataController = async (req, res) => {
  try {
    const data = await exportMyDataService(req.user.id);

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Erreur export des données personnelles :", error);

    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
      success: false,
      message:
        statusCode === 500
          ? "Erreur interne du serveur"
          : error.message,
    });
  }
};

export const getMyProfileController = async (req, res) => {
  try {
    const user = await getMyProfileService(req.user.id);

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Erreur récupération profil :", error);

    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
      success: false,
      message:
        statusCode === 500
          ? "Erreur interne du serveur"
          : error.message,
    });
  }
};

export const getUserByIdController = async (req, res) => {
  try {
    const user = await getUserByIdService(req.params.id);

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Erreur récupération utilisateur :", error);

    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
      success: false,
      message:
        statusCode === 500
          ? "Erreur interne du serveur"
          : error.message,
    });
  }
};

export const getPublicUserProfileController = async (req, res) => {
  try {
    const user = await getPublicUserProfileService(req.params.id);

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Erreur récupération profil public :", error);

    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
      success: false,
      message:
        statusCode === 500
          ? "Erreur interne du serveur"
          : error.message,
    });
  }
};

export const modifierProfilController = async (req, res) => {
  try {
    const user = await modifierProfilService({
      id: req.user.id,
      ...req.body,
    });

    return res.status(200).json({
      success: true,
      message: "Profil modifié avec succès.",
      user,
    });
  } catch (error) {
    console.error("Erreur modification profil :", error);

    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
      success: false,
      message:
        statusCode === 500
          ? "Erreur interne du serveur"
          : error.message,
    });
  }
};

export const supprimerCompteController = async (req, res) => {
  try {
    const result = await supprimerCompteService(req.user.id);

    clearAuthCookie(res);

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error("Erreur suppression compte :", error);

    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
      success: false,
      message:
        statusCode === 500
          ? "Erreur interne du serveur"
          : error.message,
    });
  }
};

export const getUsersController = async (req, res) => {
  try {
    const users = await getUsersService();

    return res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    console.error("Erreur récupération utilisateurs :", error);

    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
      success: false,
      message:
        statusCode === 500
          ? "Erreur interne du serveur"
          : error.message,
    });
  }
};

export const searchUsersController = async (req, res) => {
  try {
    const users = await searchUsersService(req.query.q, req.user.id);

    return res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    console.error("Erreur recherche utilisateurs :", error);

    return res.status(500).json({
      success: false,
      message: "Erreur interne du serveur",
    });
  }
};

export const updateMyLocationController = async (req, res) => {
  try {
    const location = await updateMyLocationService(req.user.id, req.body);

    return res.status(200).json({ success: true, ...location });
  } catch (error) {
    console.error("Erreur mise à jour de la position :", error);

    return res.status(500).json({
      success: false,
      message: "Erreur interne du serveur",
    });
  }
};

export const deleteMyLocationController = async (req, res) => {
  try {
    const location = await deleteMyLocationService(req.user.id);

    return res.status(200).json({ success: true, ...location });
  } catch (error) {
    console.error("Erreur suppression de la position :", error);

    return res.status(500).json({
      success: false,
      message: "Erreur interne du serveur",
    });
  }
};
