"use strict";

module.exports = {
  async up(queryInterface) {
    const tableDescription =
      await queryInterface.describeTable("users");

    if (!tableDescription.terms_accepted_at) {
      await queryInterface.addColumn(
        "users",
        "terms_accepted_at",
        {
          type: queryInterface.sequelize.constructor.DATE,
          allowNull: true,
        },
      );
    }

    if (!tableDescription.privacy_accepted_at) {
      await queryInterface.addColumn(
        "users",
        "privacy_accepted_at",
        {
          type: queryInterface.sequelize.constructor.DATE,
          allowNull: true,
        },
      );
    }

    if (!tableDescription.legal_version) {
      await queryInterface.addColumn(
        "users",
        "legal_version",
        {
          type: queryInterface.sequelize.constructor.STRING(50),
          allowNull: true,
        },
      );
    }

    if (!tableDescription.age_confirmed_at) {
      await queryInterface.addColumn(
        "users",
        "age_confirmed_at",
        {
          type: queryInterface.sequelize.constructor.DATE,
          allowNull: true,
        },
      );
    }
  },

  async down(queryInterface) {
    const tableDescription =
      await queryInterface.describeTable("users");

    if (tableDescription.age_confirmed_at) {
      await queryInterface.removeColumn(
        "users",
        "age_confirmed_at",
      );
    }

    if (tableDescription.legal_version) {
      await queryInterface.removeColumn(
        "users",
        "legal_version",
      );
    }

    if (tableDescription.privacy_accepted_at) {
      await queryInterface.removeColumn(
        "users",
        "privacy_accepted_at",
      );
    }

    if (tableDescription.terms_accepted_at) {
      await queryInterface.removeColumn(
        "users",
        "terms_accepted_at",
      );
    }
  },
};