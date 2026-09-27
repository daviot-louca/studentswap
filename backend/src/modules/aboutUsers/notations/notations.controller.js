import {
    getNotations,
    getNotationById,
    getNotationForProposition,
    getNotationsForUser,
    createNotation,
    deleteNotation,
  } from "./notations.service.js";
  
  export const allNotations = async (req, res, next) => {
    try {
      const notations = await getNotations();
  
      res.status(200).json({
        success: true,
        data: notations,
      });
    } catch (error) {
      next(error);
    }
  };
  
  export const notation = async (req, res, next) => {
    try {
      const result = await getNotationById(req.params.id);
  
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  export const notationsForUser = async (req, res, next) => {
    try {
      const result = await getNotationsForUser(req.params.userId);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  export const notationForProposition = async (req, res, next) => {
    try {
      const result = await getNotationForProposition(
        req.params.id,
        req.user.id,
      );

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };
  
  export const createNewNotation = async (req, res, next) => {
    try {
      const result = await createNotation({
        ...req.body,
        reviewerId: req.user.id,
      });
  
      res.status(201).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };
  
  export const removeNotation = async (req, res, next) => {
    try {
      const result = await deleteNotation(
        req.params.id,
        req.user.id
      );
  
      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  };
