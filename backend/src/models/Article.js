import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Article = sequelize.define(
  "Article",
  {
    Id_articles: {
      type: DataTypes.UUID,
      primaryKey: true,
      allowNull: false,
      defaultValue: DataTypes.UUIDV4,
    },

    titre: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },

    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },

    souhaite_echange: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    Id_users: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    Id_subCategories: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    Id_etatArticle: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    Id_typeAnnonce: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    // Passe à true quand une proposition est acceptée
    est_vendu: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },

    vendu_at: {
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
  },
  {
    tableName: "articles",
    timestamps: false,
  },
);

export default Article;