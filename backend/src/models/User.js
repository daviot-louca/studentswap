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
    },

    prenom: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },

    nom: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },

    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
    },

    motsDePasse: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    nbrConnexion:{
      type: DataTypes.INTEGER(),
      allowNull:false,
      defaultValue:0
    },

    Id_villes: {
      type: DataTypes.UUID,
      allowNull: true,
    },

    Id_roles: {
      type: DataTypes.UUID,
      allowNull: false,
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
  },
  {
    tableName: "users",
    timestamps: false,
  },
);

export default User;
