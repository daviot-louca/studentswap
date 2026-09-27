import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Abonnement = sequelize.define(
  "Abonnement",
  {
    Id_abonnements: {
      type: DataTypes.UUID,
      primaryKey: true,
      allowNull: false,
      defaultValue: DataTypes.UUIDV4,
    },

    Id_user_abonne: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    Id_user_suivi: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "abonnements",
    timestamps: false,
  },
);

export default Abonnement;
