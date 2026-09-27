import { Abonnement, User } from "../../../models/index.js";

const getUserOrThrow = async (userId) => {
  const user = await User.findByPk(userId, {
    attributes: ["Id_users", "pseudo", "prenom", "nom"],
  });

  if (!user) {
    const error = new Error("Utilisateur introuvable");
    error.statusCode = 404;
    throw error;
  }

  return user;
};

export const getAbonnementStatus = async (subscriberId, followedUserId) => {
  await getUserOrThrow(followedUserId);

  const abonnement = await Abonnement.findOne({
    where: {
      Id_user_abonne: subscriberId,
      Id_user_suivi: followedUserId,
    },
  });

  return {
    following: Boolean(abonnement),
  };
};

export const createAbonnement = async (subscriberId, followedUserId) => {
  if (String(subscriberId) === String(followedUserId)) {
    const error = new Error("Vous ne pouvez pas vous abonner à vous-même");
    error.statusCode = 400;
    throw error;
  }

  await getUserOrThrow(followedUserId);

  const [abonnement] = await Abonnement.findOrCreate({
    where: {
      Id_user_abonne: subscriberId,
      Id_user_suivi: followedUserId,
    },
    defaults: {
      Id_user_abonne: subscriberId,
      Id_user_suivi: followedUserId,
      created_at: new Date(),
    },
  });

  return {
    following: true,
    abonnement,
  };
};

export const deleteAbonnement = async (subscriberId, followedUserId) => {
  await getUserOrThrow(followedUserId);

  await Abonnement.destroy({
    where: {
      Id_user_abonne: subscriberId,
      Id_user_suivi: followedUserId,
    },
  });

  return {
    following: false,
  };
};
