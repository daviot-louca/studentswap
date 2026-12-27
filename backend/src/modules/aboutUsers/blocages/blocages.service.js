import { Op } from "sequelize";
import sequelize from "../../../config/database.js";
import { Abonnement, Blocage, User } from "../../../models/index.js";

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

/*
 * Sous-requête SQL : membres bloqués par l'utilisateur ou qui l'ont bloqué.
 * Le blocage joue dans les deux sens.
 */
export const blockedUsersSql = (userId) => {
  const id = sequelize.escape(userId);

  return sequelize.literal(
    `(SELECT "Id_user_bloque" FROM "blocages" WHERE "Id_user_bloqueur" = ${id}
      UNION SELECT "Id_user_bloqueur" FROM "blocages" WHERE "Id_user_bloque" = ${id})`,
  );
};

export const getBlockedUserIds = async (userId) => {
  const rows = await Blocage.findAll({
    where: {
      [Op.or]: [{ Id_user_bloqueur: userId }, { Id_user_bloque: userId }],
    },
    raw: true,
  });

  return [
    ...new Set(
      rows.map((row) =>
        row.Id_user_bloqueur === userId ? row.Id_user_bloque : row.Id_user_bloqueur,
      ),
    ),
  ];
};

// 403 si l'un des deux a bloqué l'autre
export const assertNotBlocked = async (userId, otherUserId) => {
  const count = await Blocage.count({
    where: {
      [Op.or]: [
        { Id_user_bloqueur: userId, Id_user_bloque: otherUserId },
        { Id_user_bloqueur: otherUserId, Id_user_bloque: userId },
      ],
    },
  });

  if (count > 0) {
    throw createError("Vous ne pouvez plus échanger avec cette personne.", 403);
  }
};

export const getMyBlocages = async (userId) => {
  const rows = await Blocage.findAll({
    where: { Id_user_bloqueur: userId },
    include: [
      {
        model: User,
        as: "bloque",
        attributes: ["Id_users", "pseudo"],
        required: true,
      },
    ],
    order: [["created_at", "DESC"]],
  });

  return rows.map((row) => row.bloque);
};

export const createBlocage = async (userId, blockedUserId) => {
  if (userId === blockedUserId) {
    throw createError("Vous ne pouvez pas vous bloquer vous-même.", 400);
  }

  if (!(await User.count({ where: { Id_users: blockedUserId } }))) {
    throw createError("Utilisateur introuvable.", 404);
  }

  await Blocage.findOrCreate({
    where: { Id_user_bloqueur: userId, Id_user_bloque: blockedUserId },
  });

  // Plus de notification « nouvel article » entre les deux
  await Abonnement.destroy({
    where: {
      [Op.or]: [
        { Id_user_abonne: userId, Id_user_suivi: blockedUserId },
        { Id_user_abonne: blockedUserId, Id_user_suivi: userId },
      ],
    },
  });
};

export const deleteBlocage = (userId, blockedUserId) =>
  Blocage.destroy({
    where: { Id_user_bloqueur: userId, Id_user_bloque: blockedUserId },
  });
