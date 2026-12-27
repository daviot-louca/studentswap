import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const BadgeUtilisateur = sequelize.define(
  "BadgeUtilisateur",
  {
    Id_badges_utilisateurs: {
      type: DataTypes.UUID,
      primaryKey: true,
      allowNull: false,
      defaultValue: DataTypes.UUIDV4,
    },
    Id_users: { type: DataTypes.UUID, allowNull: false },
    code: { type: DataTypes.STRING(60), allowNull: false },
    vu: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    en_avant: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  { tableName: "badges_utilisateurs", timestamps: false },
);

export default BadgeUtilisateur;
