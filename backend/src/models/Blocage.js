import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const Blocage = sequelize.define(
  "Blocage",
  {
    Id_blocages: {
      type: DataTypes.UUID,
      primaryKey: true,
      allowNull: false,
      defaultValue: DataTypes.UUIDV4,
    },

    Id_user_bloqueur: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    Id_user_bloque: {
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
    tableName: "blocages",
    timestamps: false,
  },
);

export default Blocage;
