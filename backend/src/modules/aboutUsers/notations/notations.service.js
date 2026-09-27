import Notation from "../../../models/Notation.js";
import User from "../../../models/User.js";
import Article from "../../../models/Article.js";
import PropositionTroc from "../../../models/PropositionTroc.js";

const reviewerInclude = {
  model: User,
  as: "notateur",
  attributes: ["Id_users", "pseudo", "prenom", "nom"],
  required: false,
};

const notationIncludes = [reviewerInclude];

export const getNotations = async () => {
  return Notation.findAll({
    include: notationIncludes,
    order: [["created_at", "DESC"]],
  });
};

export const getNotationsForUser = async (userId) => {
  return Notation.findAll({
    where: {
      Id_users: userId,
    },
    include: notationIncludes,
    order: [["created_at", "DESC"]],
  });
};

export const getNotationById = async (id) => {
  const notation = await Notation.findByPk(id, {
    include: [
      {
        model: User,
        as: "user",
        attributes: ["Id_users", "pseudo", "prenom", "nom"],
      },
      reviewerInclude,
    ],
  });

  if (!notation) {
    const error = new Error("Notation introuvable");
    error.statusCode = 404;
    throw error;
  }

  return notation;
};

export const getNotationForProposition = async (propositionId, userId) => {
  return Notation.findOne({
    where: {
      Id_propositions_troc: propositionId,
      Id_user_notateur: userId,
    },
    include: notationIncludes,
  });
};

export const createNotation = async ({
  reviewerId,
  Id_users,
  note,
  commentaire,
  Id_propositions_troc,
}) => {
  if (!Id_propositions_troc) {
    const error = new Error(
      "Une notation doit être liée à une proposition acceptée",
    );
    error.statusCode = 400;
    throw error;
  }

  if (String(reviewerId) === String(Id_users)) {
    const error = new Error("Vous ne pouvez pas vous noter vous-même");
    error.statusCode = 400;
    throw error;
  }

  const targetUser = await User.findByPk(Id_users);

  if (!targetUser) {
    const error = new Error("Utilisateur à noter introuvable");
    error.statusCode = 404;
    throw error;
  }

  let proposition = null;

  proposition = await PropositionTroc.findByPk(Id_propositions_troc, {
    include: [
      {
        model: Article,
        as: "article",
        attributes: ["Id_articles", "Id_users"],
      },
    ],
  });

  if (!proposition) {
    const error = new Error("Proposition introuvable");
    error.statusCode = 404;
    throw error;
  }

  if (proposition.statut !== "acceptee") {
    const error = new Error(
      "La notation est disponible après l'acceptation de la proposition",
    );
    error.statusCode = 400;
    throw error;
  }

  const ownerId = proposition.article?.Id_users;
  const participantIds = [proposition.Id_users, ownerId];

  if (!participantIds.includes(reviewerId)) {
    const error = new Error("Vous ne participez pas à cette proposition");
    error.statusCode = 403;
    throw error;
  }

  const expectedTargetId =
    String(reviewerId) === String(proposition.Id_users)
      ? ownerId
      : proposition.Id_users;

  if (String(expectedTargetId) !== String(Id_users)) {
    const error = new Error("Utilisateur à noter invalide");
    error.statusCode = 403;
    throw error;
  }

  const notationExistante = await Notation.findOne({
    where: {
      Id_users,
      Id_user_notateur: reviewerId,
      Id_propositions_troc,
    },
  });

  if (notationExistante) {
    const error = new Error("Vous avez déjà noté cette personne");
    error.statusCode = 409;
    throw error;
  }

  const now = new Date();

  return Notation.create({
    Id_users,
    Id_user_notateur: reviewerId,
    Id_propositions_troc,
    note,
    commentaire: commentaire ?? null,
    created_at: now,
    updated_at: now,
  });
};

export const deleteNotation = async (id, userId) => {
  const notation = await Notation.findByPk(id);

  if (!notation) {
    const error = new Error("Notation introuvable");
    error.statusCode = 404;
    throw error;
  }

  const canDelete = notation.Id_user_notateur
    ? String(notation.Id_user_notateur) === String(userId)
    : String(notation.Id_users) === String(userId);

  if (!canDelete) {
    const error = new Error("Vous ne pouvez pas supprimer cette notation");
    error.statusCode = 403;
    throw error;
  }

  await notation.destroy();

  return {
    message: "Notation supprimée avec succès",
  };
};
