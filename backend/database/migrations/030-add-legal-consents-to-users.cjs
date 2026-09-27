"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("users", "terms_accepted_at", {
      type: Sequelize.DATE,
      allowNull: true,
    });

    await queryInterface.addColumn("users", "privacy_accepted_at", {
      type: Sequelize.DATE,
      allowNull: true,
    });

    await queryInterface.addColumn("users", "legal_version", {
      type: Sequelize.STRING(50),
      allowNull: true,
    });

    await queryInterface.addColumn("users", "age_confirmed_at", {
      type: Sequelize.DATE,
      allowNull: true,
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn("users", "age_confirmed_at");
    await queryInterface.removeColumn("users", "legal_version");
    await queryInterface.removeColumn("users", "privacy_accepted_at");
    await queryInterface.removeColumn("users", "terms_accepted_at");
  },
};
