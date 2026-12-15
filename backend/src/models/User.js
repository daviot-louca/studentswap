import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const User = sequelize.define(
  "User",
  {
    Id_users: {
      type: DataTypes.UUID,
      primaryKey: true,
      allowNull: false,
      defaultValue: DataTypes.UUIDV4,
    },

    pseudo: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: {
          msg: "Le pseudo est obligatoire.",
        },
        len: {
          args: [2, 100],
          msg: "Le pseudo doit contenir entre 2 et 100 caractères.",
        },
      },
    },

    prenom: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: {
          msg: "Le prénom est obligatoire.",
        },
        len: {
          args: [1, 100],
          msg: "Le prénom est invalide.",
        },
      },
    },

    nom: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: {
          msg: "Le nom est obligatoire.",
        },
        len: {
          args: [1, 100],
          msg: "Le nom est invalide.",
        },
      },
    },

    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,

      set(value) {
        if (typeof value === "string") {
          this.setDataValue(
            "email",
            value.trim().toLowerCase(),
          );
        }
      },

      validate: {
        notEmpty: {
          msg: "L'email est obligatoire.",
        },

        isEmail: {
          msg: "L'adresse email est invalide.",
        },
      },
    },

    motsDePasse: {
      type: DataTypes.STRING(255),
      allowNull: false,

      validate: {
        notEmpty: {
          msg: "Le mot de passe est obligatoire.",
        },
      },
    },

    nbrConnexion: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,

      validate: {
        min: {
          args: [0],
          msg: "Le nombre de connexions ne peut pas être négatif.",
        },

        isInt: {
          msg: "Le nombre de connexions doit être un entier.",
        },
      },
    },

    /*
     * Statut du compte utilisateur.
     *
     * active     = compte utilisable
     * suspended  = compte temporairement suspendu
     * banned     = compte définitivement banni
     */
    status: {
      type: DataTypes.ENUM(
        "active",
        "suspended",
        "banned",
      ),

      allowNull: false,

      defaultValue: "active",

      validate: {
        isIn: {
          args: [
            [
              "active",
              "suspended",
              "banned",
            ],
          ],

          msg: "Le statut utilisateur est invalide.",
        },
      },
    },

    /*
     * Informations utilisées lorsqu'un
     * compte est banni.
     */
    banned_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    banned_reason: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },

    Id_villes: {
      type: DataTypes.UUID,
      allowNull: true,
    },

    Id_roles: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    // Fin d'une suspension temporaire : le compte redevient actif
    suspended_until: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    // null = email pas encore confirmé (connexion refusée)
    email_verified_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },

    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },

    terms_accepted_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    privacy_accepted_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    legal_version: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },

    age_confirmed_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    newsletter_optin: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },

    newsletter_optin_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    // Position GPS (navigateur) pour la recherche « autour de moi ».
    // Donnée privée : jamais renvoyée aux autres utilisateurs.
    latitude: {
      type: DataTypes.DOUBLE,
      allowNull: true,
    },

    longitude: {
      type: DataTypes.DOUBLE,
      allowNull: true,
    },

    localisation_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },

  {
    tableName: "users",

    // La position exacte n'est jamais chargée par défaut
    defaultScope: {
      attributes: { exclude: ["latitude", "longitude", "localisation_at"] },
    },

    timestamps: false,

    indexes: [
      {
        unique: true,
        fields: ["email"],
      },

      {
        unique: true,
        fields: ["pseudo"],
      },

      {
        fields: ["Id_roles"],
      },

      {
        fields: ["Id_villes"],
      },

      {
        fields: ["status"],
      },
    ],
  },
);

export default User;