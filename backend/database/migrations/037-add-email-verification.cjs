"use strict";

/*
 * Confirmation de l'adresse email.
 * null = adresse pas encore confirmée : la connexion est refusée.
 * Les comptes existants sont considérés comme confirmés.
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    const users = await queryInterface.describeTable("users");

    if (!users.email_verified_at) {
      await queryInterface.addColumn("users", "email_verified_at", {
        type: Sequelize.DATE,
        allowNull: true,
      });

      await queryInterface.sequelize.query(
        "UPDATE users SET email_verified_at = created_at",
      );
    }
  },

  async down(queryInterface) {
    await queryInterface.removeColumn("users", "email_verified_at");
  },
};
