import Favorite from "../../../models/Favorite.js";
import Article from "../../../models/Article.js";
import ArticlePhoto from "../../../models/ArticlePhoto.js";
import User from "../../../models/User.js";
import Ville from "../../../models/Ville.js";

import { trackEvent } from "../../analytics/analytics.service.js";
import { ANALYTICS_EVENTS } from "../../analytics/analytics.events.js";

const articleInclude = {
  model: Article,
  as: "article",
  include: [
    {
      model: ArticlePhoto,
      as: "photos",
      required: false,
      attributes: ["Id_photosArticle", "url", "ordre"],
    },
    {
      model: User,
      as: "user",
      attributes: ["Id_users", "pseudo", "prenom", "nom"],
      include: [
        {
          model: Ville,
          as: "ville",
          attributes: ["Id_villes", "nom"],
        },
      ],
    },
  ],
};

/*
 * Récupérer tous les favoris
 * de l'utilisateur.
 */
export const getFavoritesService = async (userId) => {
  try {
    // Les articles vendus disparaissent des favoris
    return await Favorite.findAll({
      where: {
        Id_users: userId,
      },
      include: [
        {
          ...articleInclude,
          where: { est_vendu: false },
          required: true,
        },
      ],
      order: [["created_at", "DESC"]],
    });
  } catch (error) {
    console.error("Erreur récupération favoris :", error);

    throw error;
  }
};

/*
 * Récupérer un favori pour un article.
 */
export const getFavoriteService = async (articleId, userId) => {
  try {
    return await Favorite.findOne({
      where: {
        Id_users: userId,
        Id_articles: articleId,
      },
      include: [articleInclude],
    });
  } catch (error) {
    console.error("Erreur récupération favori :", error);

    throw error;
  }
};

/*
 * Ajouter un article aux favoris.
 */
export const addFavoriteService = async (articleId, userId) => {
  try {
    const article = await Article.findByPk(articleId);

    if (!article) {
      const error = new Error("Article introuvable");

      error.statusCode = 404;

      throw error;
    }

    /*
     * Empêche un utilisateur de
     * mettre sa propre annonce
     * en favori.
     */
    if (article.Id_users === userId) {
      const error = new Error(
        "Vous ne pouvez pas ajouter votre propre article aux favoris",
      );

      error.statusCode = 400;

      throw error;
    }

    const existingFavorite = await Favorite.findOne({
      where: {
        Id_users: userId,
        Id_articles: articleId,
      },
    });

    if (existingFavorite) {
      const error = new Error("Cet article est déjà dans vos favoris");

      error.statusCode = 409;

      throw error;
    }

    const favorite = await Favorite.create({
      Id_users: userId,
      Id_articles: articleId,
    });

    /*
     * Analytics :
     * le favori est une interaction
     * importante pour mesurer l'intérêt
     * porté aux annonces.
     *
     * L'erreur Analytics ne doit pas
     * empêcher l'ajout au favori.
     */
    try {
      await trackEvent({
        event: ANALYTICS_EVENTS.ARTICLE_FAVORITED,
        userId,
        articleId,
      });
    } catch (analyticsError) {
      console.error("Erreur analytics favori :", analyticsError);
    }

    return favorite;
  } catch (error) {
    console.error("Erreur ajout favori :", error);

    throw error;
  }
};

/*
 * Retirer un article des favoris.
 */
export const removeFavoriteService = async (articleId, userId) => {
  try {
    const favorite = await Favorite.findOne({
      where: {
        Id_users: userId,
        Id_articles: articleId,
      },
    });

    if (!favorite) {
      const error = new Error("Cet article n'est pas dans vos favoris");

      error.statusCode = 404;

      throw error;
    }

    await favorite.destroy();

    return true;
  } catch (error) {
    console.error("Erreur suppression favori :", error);

    throw error;
  }
};
