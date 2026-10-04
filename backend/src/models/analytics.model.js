import { DataTypes } from "sequelize";
import sequelize from "../config/database.js";

const AnalyticsEvent = sequelize.define(
  "AnalyticsEvent",
  {
    Id_analytics_events: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },

    event: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },

    Id_users: {
      type: DataTypes.UUID,
      allowNull: true,
    },

    Id_articles: {
      type: DataTypes.UUID,
      allowNull: true,
    },

    metadata: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: () => ({}),
    },
  },
  {
    tableName: "analytics_events",

    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",

    indexes: [
      {
        fields: ["event"],
      },
      {
        fields: ["created_at"],
      },
      {
        fields: ["Id_users"],
      },
      {
        fields: ["Id_articles"],
      },
      {
        fields: ["event", "created_at"],
      },
    ],
  },
);

export default AnalyticsEvent;