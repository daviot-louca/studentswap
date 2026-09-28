import {
    getAdminUsersService,
    getAdminUserByIdService,
    updateAdminUserService,
    deleteAdminUserService,
  } from "./adminUser.service.js";
  
  const handleError = (res, error, context) => {
    console.error(`${context} :`, error);
  
    const statusCode = error.statusCode || 500;
  
    return res.status(statusCode).json({
      success: false,
      message:
        statusCode === 500
          ? "Erreur interne du serveur."
          : error.message,
    });
  };
  
  /**
   * GET /api/admin/users
   */
  export const getAdminUsersController = async (req, res) => {
    try {
      const result = await getAdminUsersService({
        page: req.query.page,
        limit: req.query.limit,
        search: req.query.search,
        role: req.query.role,
        ville: req.query.ville,
      });
  
      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      return handleError(
        res,
        error,
        "Erreur récupération utilisateurs admin",
      );
    }
  };
  
  /**
   * GET /api/admin/users/:id
   */
  export const getAdminUserByIdController = async (req, res) => {
    try {
      const user = await getAdminUserByIdService(req.params.id);
  
      return res.status(200).json({
        success: true,
        user,
      });
    } catch (error) {
      return handleError(
        res,
        error,
        "Erreur récupération utilisateur admin",
      );
    }
  };
  
  /**
   * PATCH /api/admin/users/:id
   */
  export const updateAdminUserController = async (req, res) => {
    try {
      const user = await updateAdminUserService({
        id: req.params.id,
        ...req.body,
      });
  
      return res.status(200).json({
        success: true,
        message: "Utilisateur modifié avec succès.",
        user,
      });
    } catch (error) {
      return handleError(
        res,
        error,
        "Erreur modification utilisateur admin",
      );
    }
  };
  
  /**
   * DELETE /api/admin/users/:id
   */
  export const deleteAdminUserController = async (req, res) => {
    try {
      if (String(req.user.id) === String(req.params.id)) {
        return res.status(400).json({
          success: false,
          message: "Un administrateur ne peut pas supprimer son propre compte depuis cette interface.",
        });
      }
  
      const result = await deleteAdminUserService(req.params.id);
  
      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      return handleError(
        res,
        error,
        "Erreur suppression utilisateur admin",
      );
    }
  };