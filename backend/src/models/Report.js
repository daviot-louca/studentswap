import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Report = sequelize.define(
  "Report",
  {
    Id_reports: {
      type: DataTypes.UUID,
      primaryKey: true,
      allowNull: false,
      defaultValue: DataTypes.UUIDV4,
    },

    motif: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },

    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    statut: {
      type: DataTypes.ENUM(
        "en_attente",
        "traite",
        "rejete"
      ),
      allowNull: false,
      defaultValue: "en_attente",
    },

    Id_users: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    Id_user_signale: {
      type: DataTypes.UUID,
      allowNull: true,
    },

    Id_articles: {
      type: DataTypes.UUID,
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
    tableName: "reports",
    timestamps: false,
  }
);

export default Report;
