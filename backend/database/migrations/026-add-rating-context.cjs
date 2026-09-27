"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("notation", "Id_user_notateur", {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: "users",
        key: "Id_users",
      },
      onUpdate: "CASCADE",
      onDelete: "SET NULL",
    });

    await queryInterface.addColumn("notation", "Id_propositions_troc", {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: "propositions_troc",
        key: "Id_propositions_troc",
      },
      onUpdate: "CASCADE",
      onDelete: "SET NULL",
    });

    await queryInterface.addIndex(
      "notation",
      ["Id_users", "Id_user_notateur", "Id_propositions_troc"],
      {
        name: "notation_user_notateur_proposition_unique",
        unique: true,
      },
    );
  },

  async down(queryInterface) {
    await queryInterface.removeIndex(
      "notation",
      "notation_user_notateur_proposition_unique",
    );
    await queryInterface.removeColumn("notation", "Id_propositions_troc");
    await queryInterface.removeColumn("notation", "Id_user_notateur");
  },
};
