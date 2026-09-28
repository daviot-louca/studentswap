import { Op } from "sequelize";

import User from "../../../models/User.js";
import Role from "../../../models/Role.js";
import Ville from "../../../models/Ville.js";
import UserPhoto from "../../../models/UserPhoto.js";
import Article from "../../../models/Article.js";
import Favorite from "../../../models/Favorite.js";
import PropositionTroc from "../../../models/PropositionTroc.js";

const userAttributes = {
  exclude: ["motsDePasse"],
};

const userIncludes = [
  {
    model: Role,
    as: "role",
    attributes: ["Id_roles", "nom"],
    required: false,
  },
  {
    model: Ville,
    as: "ville",
    attributes: ["Id_villes", "nom"],
    required: false,
  },
  {
    model: UserPhoto,
    as: "photos",
    attributes: ["Id_usersPhotos", "photo", "created_at"],
    required: false,
  },
];

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

/**
 * Récupération paginée des utilisateurs.
 */
export const getAdminUsersService = async ({
  page = 1,
  limit = 20,
  search = "",
  role = "",
  ville = "",
}) => {
  const safePage = Math.max(Number.parseInt(page, 10) || 1, 1);
  const safeLimit = Math.min(
    Math.max(Number.parseInt(limit, 10) || 20, 1),
    100,
  );

  const offset = (safePage - 1) * safeLimit;

  const where = {};

  const trimmedSearch = String(search || "").trim();

  if (trimmedSearch) {
    where[Op.or] = [
      {
        prenom: {
          [Op.iLike]: `%${trimmedSearch}%`,
        },
      },
      {
        nom: {
          [Op.iLike]: `%${trimmedSearch}%`,
        },
      },
      {
        pseudo: {
          [Op.iLike]: `%${trimmedSearch}%`,
        },
      },
      {
        email: {
          [Op.iLike]: `%${trimmedSearch}%`,
        },
      },
    ];
  }

  if (ville) {
    where.Id_villes = ville;
  }

  const include = [
    {
      model: Role,
      as: "role",
      attributes: ["Id_roles", "nom"],
      required: Boolean(role),
      ...(role
        ? {
            where: {
              nom: role,
            },
          }
        : {}),
    },
    {
      model: Ville,
      as: "ville",
      attributes: ["Id_villes", "nom"],
      required: false,
    },
    {
      model: UserPhoto,
      as: "photos",
      attributes: ["Id_usersPhotos", "photo", "created_at"],
      required: false,
    },
  ];

  const { rows, count } = await User.findAndCountAll({
    where,
    attributes: userAttributes,
    include,
    distinct: true,
    limit: safeLimit,
    offset,
    order: [["created_at", "DESC"]],
  });

  return {
    users: rows,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total: count,
      totalPages: Math.ceil(count / safeLimit),
    },
  };
};

/**
 * Récupération détaillée d'un utilisateur.
 */
export const getAdminUserByIdService = async (id) => {
  const user = await User.findByPk(id, {
    attributes: userAttributes,
    include: userIncludes,
  });

  if (!user) {
    throw createError("Utilisateur introuvable.", 404);
  }

  const [
    articles,
    favorites,
    proposalsSent,
    proposalsReceived,
  ] = await Promise.all([
    Article.count({
      where: {
        Id_users: id,
      },
    }),

    Favorite.count({
      where: {
        Id_users: id,
      },
    }),

    PropositionTroc.count({
      where: {
        Id_users: id,
      },
    }),

    PropositionTroc.count({
      include: [
        {
          model: Article,
          as: "article",
          where: {
            Id_users: id,
          },
          required: true,
        },
      ],
    }),
  ]);

  return {
    ...user.toJSON(),

    stats: {
      articles,
      favorites,
      proposalsSent,
      proposalsReceived,
    },
  };
};

/**
 * Modification administrative d'un utilisateur.
 *
 * Pour l'instant on autorise les informations de profil
 * et la ville. La gestion du rôle peut être ajoutée séparément.
 */
export const updateAdminUserService = async ({
  id,
  prenom,
  nom,
  pseudo,
  email,
  Id_villes,
}) => {
  const user = await User.findByPk(id);

  if (!user) {
    throw createError("Utilisateur introuvable.", 404);
  }

  if (email !== undefined && email !== user.email) {
    const existingEmail = await User.findOne({
      where: {
        email,
        Id_users: {
          [Op.ne]: id,
        },
      },
    });

    if (existingEmail) {
      throw createError("Cet email est déjà utilisé.", 409);
    }
  }

  if (pseudo !== undefined && pseudo !== user.pseudo) {
    const existingPseudo = await User.findOne({
      where: {
        pseudo,
        Id_users: {
          [Op.ne]: id,
        },
      },
    });

    if (existingPseudo) {
      throw createError("Ce pseudo est déjà utilisé.", 409);
    }
  }

  if (Id_villes !== undefined) {
    if (Id_villes === null || Id_villes === "") {
      user.Id_villes = null;
    } else {
      const ville = await Ville.findByPk(Id_villes);

      if (!ville) {
        throw createError("Ville introuvable.", 400);
      }

      user.Id_villes = Id_villes;
    }
  }

  if (prenom !== undefined) {
    user.prenom = prenom;
  }

  if (nom !== undefined) {
    user.nom = nom;
  }

  if (pseudo !== undefined) {
    user.pseudo = pseudo;
  }

  if (email !== undefined) {
    user.email = email;
  }

  user.updated_at = new Date();

  await user.save();

  return getAdminUserByIdService(id);
};

/**
 * Suppression administrative complète du compte.
 *
 * Pour éviter de dupliquer toute la logique métier de suppression,
 * on reprend le service existant du module users.
 */
export const deleteAdminUserService = async (id) => {
  const user = await User.findByPk(id);

  if (!user) {
    throw createError("Utilisateur introuvable.", 404);
  }

  await user.destroy();

  return {
    message: "Utilisateur supprimé avec succès.",
  };
};