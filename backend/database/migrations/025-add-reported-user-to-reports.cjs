"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    const tableDescription = await queryInterface.describeTable("reports");

    if (!tableDescription.Id_user_signale) {
      await queryInterface.addColumn("reports", "Id_user_signale", {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: "users",
          key: "Id_users",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      });
    }
  },

  async down(queryInterface) {
    const tableDescription = await queryInterface.describeTable("reports");

    if (tableDescription.Id_user_signale) {
      await queryInterface.removeColumn("reports", "Id_user_signale");
    }
  },
};
