"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("abonnements", {
      Id_abonnements: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },

      Id_user_abonne: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "users",
          key: "Id_users",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      Id_user_suivi: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "users",
          key: "Id_users",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn("NOW"),
      },
    });

    await queryInterface.addIndex(
      "abonnements",
      ["Id_user_abonne", "Id_user_suivi"],
      {
        name: "abonnements_abonne_suivi_unique",
        unique: true,
      },
    );
  },

  async down(queryInterface) {
    await queryInterface.removeIndex(
      "abonnements",
      "abonnements_abonne_suivi_unique",
    );
    await queryInterface.dropTable("abonnements");
  },
};
