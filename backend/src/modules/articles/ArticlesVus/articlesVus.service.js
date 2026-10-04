import ArticlesVus from "../../../models/ArticlesVus.js";
import Article from "../../../models/Article.js";

import { trackEvent } from "../../analytics/analytics.service.js";
import { ANALYTICS_EVENTS } from "../../analytics/analytics.events.js";

export const getArticlesVusService = async (userId) => {
  return await ArticlesVus.findAll({
    where: {
      Id_users: userId,
    },
    include: [
      {
        model: Article,
        as: "article",
      },
    ],
    order: [["created_at", "DESC"]],
  });
};

export const getArticleVuService = async (articleId, userId) => {
  const articleVu = await ArticlesVus.findOne({
    where: {
      Id_users: userId,
      Id_articles: articleId,
    },
    include: [
      {
        model: Article,
        as: "article",
      },
    ],
  });

  if (!articleVu) {
    const error = new Error("Article non trouvé dans l'historique.");
    error.statusCode = 404;
    throw error;
  }

  return articleVu;
};

export const addArticleVuService = async (articleId, userId, direction) => {
  const article = await Article.findByPk(articleId);

  if (!article) {
    const error = new Error("Article introuvable.");
    error.statusCode = 404;
    throw error;
  }

  const existingArticleVu = await ArticlesVus.findOne({
    where: {
      Id_users: userId,
      Id_articles: articleId,
    },
  });

  // On garde une seule entrée dans l'historique des articles vus.
  if (!existingArticleVu) {
    await ArticlesVus.create({
      Id_users: userId,
      Id_articles: articleId,
    });
  }

  // Chaque swipe est enregistré dans Analytics,
  // même si l'article avait déjà été vu.
  if (direction === "left") {
    await trackEvent({
      event: ANALYTICS_EVENTS.SWIPE_LEFT,
      userId,
      articleId,
    });
  } else if (direction === "right") {
    await trackEvent({
      event: ANALYTICS_EVENTS.SWIPE_RIGHT,
      userId,
      articleId,
    });
  }

  return (
    existingArticleVu ||
    (await ArticlesVus.findOne({
      where: {
        Id_users: userId,
        Id_articles: articleId,
      },
    }))
  );
};

export const removeArticleVuService = async (articleId, userId) => {
  const articleVu = await ArticlesVus.findOne({
    where: {
      Id_users: userId,
      Id_articles: articleId,
    },
  });

  if (!articleVu) {
    const error = new Error("Article non trouvé dans l'historique.");
    error.statusCode = 404;
    throw error;
  }

  await articleVu.destroy();

  return true;
};
