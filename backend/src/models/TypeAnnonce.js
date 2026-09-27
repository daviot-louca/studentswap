import { DataTypes } from "sequelize";

export default (sequelize) => {
  const TypeAnnonce = sequelize.define(
    "TypeAnnonce",
    {
      Id_typeAnnonce: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },

      nom: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
      },
      actif: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      tableName: "type_annonces",
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  );

  return TypeAnnonce;
};