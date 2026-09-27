import {
    getAllTypeAnnonces,
    getActiveTypeAnnonces,
    getTypeAnnonceById,
    createTypeAnnonce,
    updateTypeAnnonce,
    deleteTypeAnnonce,
  } from "./typeArticle.service.js";
  
  import {
    createTypeAnnonceSchema,
    updateTypeAnnonceSchema,
  } from "./typeArticle.schema.js";
  
  export const getTypeAnnonces = async (req, res, next) => {
    try {
      const typeAnnonces = await getAllTypeAnnonces();
  
      res.status(200).json(typeAnnonces);
    } catch (error) {
      next(error);
    }
  };
  
  export const getActiveTypeAnnoncesController = async (req, res, next) => {
    try {
      const typeAnnonces = await getActiveTypeAnnonces();
  
      res.status(200).json(typeAnnonces);
    } catch (error) {
      next(error);
    }
  };
  
  export const getTypeAnnonce = async (req, res, next) => {
    try {
      const typeAnnonce = await getTypeAnnonceById(req.params.id);
  
      res.status(200).json(typeAnnonce);
    } catch (error) {
      next(error);
    }
  };
  
  export const createTypeAnnonceController = async (req, res, next) => {
    try {
      const data = createTypeAnnonceSchema.parse(req.body);
  
      const typeAnnonce = await createTypeAnnonce(data);
  
      res.status(201).json(typeAnnonce);
    } catch (error) {
      next(error);
    }
  };
  
  export const updateTypeAnnonceController = async (req, res, next) => {
    try {
      const data = updateTypeAnnonceSchema.parse(req.body);
  
      const typeAnnonce = await updateTypeAnnonce(
        req.params.id,
        data,
      );
  
      res.status(200).json(typeAnnonce);
    } catch (error) {
      next(error);
    }
  };
  
  export const deleteTypeAnnonceController = async (req, res, next) => {
    try {
      const result = await deleteTypeAnnonce(req.params.id);
  
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };