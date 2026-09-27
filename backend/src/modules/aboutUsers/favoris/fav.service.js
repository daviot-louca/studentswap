import Favorite from "../../../models/Favorite.js";
import Article from "../../../models/Article.js";
import ArticlePhoto from "../../../models/ArticlePhoto.js";
import User from "../../../models/User.js";
import Ville from "../../../models/Ville.js";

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
      include: [{ model: Ville, as: "ville", attributes: ["Id_villes", "nom"] }],
    },
  ],
};

// Récupérer tous les favoris de l'utilisateur
export const getFavoritesService = async (userId) => {
  try {
    return await Favorite.findAll({
      where: {
        Id_users: userId,
      },
      include: [
        articleInclude,
      ],
      order: [["created_at", "DESC"]],
    });
  } catch (error) {
    console.error("Erreur récupération favoris :", error);
    throw error;
  }
};

// Récupérer un favori pour un article
export const getFavoriteService = async (articleId, userId) => {
  try {
    return await Favorite.findOne({
      where: {
        Id_users: userId,
        Id_articles: articleId,
      },
      include: [
        articleInclude,
      ],
    });
  } catch (error) {
    console.error("Erreur récupération favori :", error);
    throw error;
  }
};

// Ajouter un article aux favoris
export const addFavoriteService = async (articleId, userId) => {
  try {
    const article = await Article.findByPk(articleId);

    if (!article) {
      const error = new Error("Article introuvable");
      error.statusCode = 404;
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

    return await Favorite.create({
      Id_users: userId,
      Id_articles: articleId,
    });
  } catch (error) {
    console.error("Erreur ajout favori :", error);
    throw error;
  }
};

// Retirer un article des favoris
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
