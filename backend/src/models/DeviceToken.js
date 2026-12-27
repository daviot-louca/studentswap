import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const DeviceToken = sequelize.define(
  "DeviceToken",
  {
    Id_device_tokens: {
      type: DataTypes.UUID,
      primaryKey: true,
      allowNull: false,
      defaultValue: DataTypes.UUIDV4,
    },

    Id_users: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    token: {
      type: DataTypes.STRING(200),
      allowNull: false,
      unique: true,
    },

    environnement: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: "production",
    },

    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "device_tokens",
    timestamps: false,
  },
);

export default DeviceToken;
