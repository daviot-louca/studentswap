import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const UserPushSubscription = sequelize.define(
  "UserPushSubscription",
  {
    Id_user_push_subscriptions: {
      type: DataTypes.UUID,
      primaryKey: true,
      allowNull: false,
      defaultValue: DataTypes.UUIDV4,
    },

    Id_users: {
      type: DataTypes.UUID,
      allowNull: false,
    },

    endpoint: {
      type: DataTypes.TEXT,
      allowNull: false,
      unique: true,
    },

    p256dh: {
      type: DataTypes.TEXT,
      allowNull: false,
    },

    auth: {
      type: DataTypes.TEXT,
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
  },
  {
    tableName: "user_push_subscriptions",
    timestamps: false,
  },
);

export default UserPushSubscription;