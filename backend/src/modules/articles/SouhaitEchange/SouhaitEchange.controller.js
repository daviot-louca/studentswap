import {
    getSouhaitsEchangeService,
    getSouhaitEchangeByIdService,
    createSouhaitEchangeService,
    updateSouhaitEchangeService,
    deleteSouhaitEchangeService,
    replaceSouhaitsEchangeService,
  } from "./SouhaitEchange.service.js";
  
  /*
   * GET /api/souhaitsEchange/article/:articleId
   */
  export const getSouhaitsEchange = async (
    req,
    res,
    next,
  ) => {
    try {
      const { articleId } = req.params;
  
      const souhaits =
        await getSouhaitsEchangeService(
          articleId,
          req.user.id,
        );
  
      res.status(200).json(souhaits);
    } catch (error) {
      next(error);
    }
  };
  
  /*
   * GET /api/souhaitsEchange/:id
   */
  export const getSouhaitEchangeById = async (
    req,
    res,
    next,
  ) => {
    try {
      const { id } = req.params;
  
      const souhait =
        await getSouhaitEchangeByIdService(
          id,
          req.user.id,
        );
  
      res.status(200).json(souhait);
    } catch (error) {
      next(error);
    }
  };
  
  /*
   * POST /api/souhaitsEchange/article/:articleId
   */
  export const createSouhaitEchange =
    async (req, res, next) => {
      try {
        const { articleId } =
          req.params;
  
        const {
          texte,
          ordre,
        } = req.body;
  
        const souhait =
          await createSouhaitEchangeService({
            articleId,
            userId: req.user.id,
            texte,
            ordre,
          });
  
        res.status(201).json(souhait);
      } catch (error) {
        next(error);
      }
    };
  
  /*
   * PATCH /api/souhaitsEchange/:id
   */
  export const updateSouhaitEchange =
    async (req, res, next) => {
      try {
        const { id } =
          req.params;
  
        const souhait =
          await updateSouhaitEchangeService(
            id,
            req.user.id,
            req.body,
          );
  
        res.status(200).json(souhait);
      } catch (error) {
        next(error);
      }
    };
  
  /*
   * DELETE /api/souhaitsEchange/:id
   */
  export const deleteSouhaitEchange =
    async (req, res, next) => {
      try {
        const { id } =
          req.params;
  
        const result =
          await deleteSouhaitEchangeService(
            id,
            req.user.id,
          );
  
        res.status(200).json(result);
      } catch (error) {
        next(error);
      }
    };
  
  /*
   * PUT /api/souhaitsEchange/article/:articleId
   *
   * Remplace complètement la liste.
   */
  export const replaceSouhaitsEchange =
    async (req, res, next) => {
      try {
        const { articleId } =
          req.params;
  
        const { souhaits } =
          req.body;
  
        const result =
          await replaceSouhaitsEchangeService({
            articleId,
            userId: req.user.id,
            souhaits,
          });
  
        res.status(200).json(result);
      } catch (error) {
        next(error);
      }
    };