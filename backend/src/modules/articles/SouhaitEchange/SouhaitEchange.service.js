import { TypeAnnonce, SouhaitEchange } from "../../../models/index.js";

import Article from "../../../models/Article.js";

/*
 * Vérifie que :
 * - l'article existe ;
 * - l'utilisateur est propriétaire de l'article ;
 * - l'article est de type "Échange".
 */
const verifyArticleEchange = async (articleId, userId) => {
  const article = await Article.findByPk(articleId, {
    include: [
      {
        model: TypeAnnonce,
        as: "typeAnnonce",
        attributes: ["Id_typeAnnonce", "nom", "actif"],
      },
    ],
  });

  if (!article) {
    const error = new Error("Article introuvable");

    error.statusCode = 404;

    throw error;
  }

  if (article.Id_users !== userId) {
    const error = new Error("Vous n'êtes pas propriétaire de cet article");

    error.statusCode = 403;

    throw error;
  }

  if (article.typeAnnonce?.nom !== "Échange") {
    const error = new Error(
      "Les souhaits d'échange sont disponibles uniquement pour les annonces de type Échange",
    );

    error.statusCode = 400;

    throw error;
  }

  return article;
};

/*
 * Récupérer tous les souhaits
 * d'un article.
 */
export const getSouhaitsEchangeService = async (articleId, userId) => {
  await verifyArticleEchange(articleId, userId);

  return SouhaitEchange.findAll({
    where: {
      Id_articles: articleId,
    },

    order: [
      ["ordre", "ASC"],
      ["created_at", "ASC"],
    ],
  });
};

/*
 * Récupérer un souhait précis.
 */
export const getSouhaitEchangeByIdService = async (souhaitId, userId) => {
  const souhait = await SouhaitEchange.findByPk(souhaitId);

  if (!souhait) {
    const error = new Error("Souhait d'échange introuvable");

    error.statusCode = 404;

    throw error;
  }

  await verifyArticleEchange(souhait.Id_articles, userId);

  return souhait;
};

/*
 * Créer un souhait.
 */
export const createSouhaitEchangeService = async ({
  articleId,
  userId,
  texte,
  ordre,
}) => {
  await verifyArticleEchange(articleId, userId);

  const texteTrimmed = texte?.trim();

  if (!texteTrimmed) {
    const error = new Error("Le souhait d'échange est obligatoire");

    error.statusCode = 400;

    throw error;
  }

  if (texteTrimmed.length > 500) {
    const error = new Error(
      "Le souhait d'échange ne peut pas dépasser 500 caractères",
    );

    error.statusCode = 400;

    throw error;
  }

  const nombreSouhaits = await SouhaitEchange.count({
    where: {
      Id_articles: articleId,
    },
  });

  if (nombreSouhaits >= 5) {
    const error = new Error(
      "Vous ne pouvez pas ajouter plus de 5 souhaits d'échange",
    );

    error.statusCode = 400;

    throw error;
  }

  let ordreFinal = nombreSouhaits;

  if (ordre !== undefined) {
    const ordreNumber = Number(ordre);

    if (!Number.isInteger(ordreNumber) || ordreNumber < 0) {
      const error = new Error("L'ordre doit être un entier positif ou nul");

      error.statusCode = 400;

      throw error;
    }

    ordreFinal = ordreNumber;
  }

  /*
   * Évite d'enregistrer deux fois
   * exactement le même souhait.
   */
  const existing = await SouhaitEchange.findOne({
    where: {
      Id_articles: articleId,
      texte: texteTrimmed,
    },
  });

  if (existing) {
    const error = new Error("Ce souhait d'échange existe déjà");

    error.statusCode = 409;

    throw error;
  }

  return SouhaitEchange.create({
    Id_articles: articleId,
    texte: texteTrimmed,
    ordre: ordreFinal,
  });
};

/*
 * Modifier un souhait.
 */
export const updateSouhaitEchangeService = async (souhaitId, userId, data) => {
  const souhait = await SouhaitEchange.findByPk(souhaitId);

  if (!souhait) {
    const error = new Error("Souhait d'échange introuvable");

    error.statusCode = 404;

    throw error;
  }

  await verifyArticleEchange(souhait.Id_articles, userId);

  if (data.texte !== undefined) {
    const texteTrimmed = data.texte?.trim();

    if (!texteTrimmed) {
      const error = new Error("Le souhait d'échange ne peut pas être vide");

      error.statusCode = 400;

      throw error;
    }

    if (texteTrimmed.length > 500) {
      const error = new Error(
        "Le souhait d'échange ne peut pas dépasser 500 caractères",
      );

      error.statusCode = 400;

      throw error;
    }

    const existing = await SouhaitEchange.findOne({
      where: {
        Id_articles: souhait.Id_articles,
        texte: texteTrimmed,
      },
    });

    if (existing && existing.Id_souhaitEchange !== souhait.Id_souhaitEchange) {
      const error = new Error("Ce souhait d'échange existe déjà");

      error.statusCode = 409;

      throw error;
    }

    souhait.texte = texteTrimmed;
  }

  if (data.ordre !== undefined) {
    const ordreNumber = Number(data.ordre);

    if (!Number.isInteger(ordreNumber) || ordreNumber < 0) {
      const error = new Error("L'ordre doit être un entier positif ou nul");

      error.statusCode = 400;

      throw error;
    }

    souhait.ordre = ordreNumber;
  }

  await souhait.save();

  return souhait;
};

/*
 * Supprimer un souhait.
 */
export const deleteSouhaitEchangeService = async (souhaitId, userId) => {
  const souhait = await SouhaitEchange.findByPk(souhaitId);

  if (!souhait) {
    const error = new Error("Souhait d'échange introuvable");

    error.statusCode = 404;

    throw error;
  }

  await verifyArticleEchange(souhait.Id_articles, userId);

  await souhait.destroy();

  return {
    message: "Souhait d'échange supprimé avec succès.",
  };
};

/*
 * Remplacer tous les souhaits
 * d'un article.
 *
 * Exemple :
 *
 * [
 *   "iPad",
 *   "Nintendo Switch",
 *   "Calculatrice Casio"
 * ]
 */
export const replaceSouhaitsEchangeService = async ({
  articleId,
  userId,
  souhaits,
}) => {
  await verifyArticleEchange(articleId, userId);

  if (!Array.isArray(souhaits)) {
    const error = new Error("Les souhaits d'échange doivent être un tableau");

    error.statusCode = 400;

    throw error;
  }

  if (souhaits.length > 5) {
    const error = new Error(
      "Vous ne pouvez pas avoir plus de 5 souhaits d'échange",
    );

    error.statusCode = 400;

    throw error;
  }

  const souhaitsNettoyes = souhaits
    .map((souhait) => {
      if (typeof souhait === "string") {
        return souhait.trim();
      }

      return souhait?.texte?.trim() || "";
    })
    .filter(Boolean);

  for (const texte of souhaitsNettoyes) {
    if (texte.length > 500) {
      const error = new Error(
        "Un souhait d'échange ne peut pas dépasser 500 caractères",
      );

      error.statusCode = 400;

      throw error;
    }
  }

  /*
   * Supprimer les doublons
   * sans tenir compte des majuscules.
   */
  const souhaitsUniques = [
    ...new Map(
      souhaitsNettoyes.map((souhait) => [souhait.toLowerCase(), souhait]),
    ).values(),
  ];

  /*
   * Remplace entièrement la liste
   * existante.
   */
  await SouhaitEchange.destroy({
    where: {
      Id_articles: articleId,
    },
  });

  if (souhaitsUniques.length === 0) {
    return [];
  }

  return SouhaitEchange.bulkCreate(
    souhaitsUniques.map((texte, index) => ({
      Id_articles: articleId,
      texte,
      ordre: index,
    })),
  );
};
