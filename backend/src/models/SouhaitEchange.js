import { DataTypes } from "sequelize";

export default (sequelize) => {
  const SouhaitEchange = sequelize.define(
    "SouhaitEchange",
    {
      Id_souhaitEchange: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },

      Id_articles: {
        type: DataTypes.UUID,
        allowNull: false,
      },

      texte: {
        type: DataTypes.TEXT,
        allowNull: false,
      },

      ordre: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
    },
    {
      tableName: "souhaits_echange",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  );

  return SouhaitEchange;
};