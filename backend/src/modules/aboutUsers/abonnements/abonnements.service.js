import {
  Abonnement,
  User,
  UserPhoto,
  Ville,
} from "../../../models/index.js";

import {
  createNotification,
} from "../notifications/notifications.service.js";

const getUserOrThrow = async (userId) => {
  const user = await User.findByPk(userId, {
    attributes: [
      "Id_users",
      "pseudo",
      "prenom",
      "nom",
    ],
  });

  if (!user) {
    const error = new Error(
      "Utilisateur introuvable",
    );

    error.statusCode = 404;

    throw error;
  }

  return user;
};

// ============================================================
// Liste des utilisateurs suivis par l'utilisateur connecté
// ============================================================

export const getMyAbonnements = async (subscriberId) => {
  const abonnements = await Abonnement.findAll({
    where: {
      Id_user_abonne: subscriberId,
    },
    include: [
      {
        model: User,
        as: "suivi",
        required: true,
        attributes: ["Id_users", "pseudo"],
        include: [
          {
            model: UserPhoto,
            as: "photos",
            required: false,
            attributes: ["Id_usersPhotos", "photo"],
          },
          {
            model: Ville,
            as: "ville",
            required: false,
            attributes: ["Id_villes", "nom"],
          },
        ],
      },
    ],
    order: [["created_at", "DESC"]],
  });

  return abonnements.map((abonnement) => abonnement.suivi);
};

// ============================================================
// Vérifier si un utilisateur suit un autre utilisateur
// ============================================================

export const getAbonnementStatus = async (
  subscriberId,
  followedUserId,
) => {
  await getUserOrThrow(followedUserId);

  const abonnement =
    await Abonnement.findOne({
      where: {
        Id_user_abonne: subscriberId,
        Id_user_suivi: followedUserId,
      },
    });

  return {
    following: Boolean(abonnement),
  };
};

// ============================================================
// Créer un abonnement
// ============================================================

export const createAbonnement = async (
  subscriberId,
  followedUserId,
) => {
  // --------------------------------------------------------
  // Impossible de s'abonner à soi-même
  // --------------------------------------------------------

  if (
    String(subscriberId) ===
    String(followedUserId)
  ) {
    const error = new Error(
      "Vous ne pouvez pas vous abonner à vous-même",
    );

    error.statusCode = 400;

    throw error;
  }

  // --------------------------------------------------------
  // Vérifier que les utilisateurs existent
  // --------------------------------------------------------

  const followedUser =
    await getUserOrThrow(followedUserId);

  const subscriber =
    await getUserOrThrow(subscriberId);

  // --------------------------------------------------------
  // Créer l'abonnement uniquement s'il n'existe pas
  // --------------------------------------------------------

  const [
    abonnement,
    created,
  ] = await Abonnement.findOrCreate({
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

  // --------------------------------------------------------
  // Notification du nouvel abonnement
  // --------------------------------------------------------

  if (created) {
    const subscriberName =
      subscriber.pseudo ||
      [subscriber.prenom, subscriber.nom]
        .filter(Boolean)
        .join(" ") ||
      "Un utilisateur";

    try {
      await createNotification({
        userId: followedUser.Id_users,
        type: "abonnement",
        contenu: `${subscriberName} s'est abonné à votre profil.`,
      });
    } catch (notificationError) {
      // Une erreur de notification ne doit pas
      // empêcher la création de l'abonnement.
      console.error(
        "Erreur création notification abonnement :",
        notificationError,
      );
    }
  }

  return {
    following: true,
    abonnement,
  };
};

// ============================================================
// Supprimer un abonnement
// ============================================================

export const deleteAbonnement = async (
  subscriberId,
  followedUserId,
) => {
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