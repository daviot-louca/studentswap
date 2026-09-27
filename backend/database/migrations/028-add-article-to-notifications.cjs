"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("notifications", "Id_articles", {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: "articles",
        key: "Id_articles",
      },
      onUpdate: "CASCADE",
      onDelete: "SET NULL",
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn("notifications", "Id_articles");
  },
};
