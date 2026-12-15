import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

/*
 * Point Swap : lieu fixe du campus, avec des créneaux fixes,
 * où les étudiants se retrouvent pour se remettre un objet.
 */
const PointSwap = sequelize.define(
  "PointSwap",
  {
    Id_points_swap: {
      type: DataTypes.UUID,
      primaryKey: true,
      allowNull: false,
      defaultValue: DataTypes.UUIDV4,
    },

    nom: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },

    lieu: {
      type: DataTypes.TEXT,
      allowNull: false,
    },

    Id_villes: {
      type: DataTypes.UUID,
      allowNull: true,
    },

    // [{ jour: 1-7 (lundi = 1), debut: "12:00", fin: "13:30" }]
    creneaux: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },

    actif: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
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
    tableName: "points_swap",
    timestamps: false,
  },
);

export default PointSwap;
