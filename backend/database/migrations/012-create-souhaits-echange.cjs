"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("souhaits_echange", {
      Id_souhaitEchange: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        allowNull: false,
        primaryKey: true,
      },

      Id_articles: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "articles",
          key: "Id_articles",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      texte: {
        type: Sequelize.TEXT,
        allowNull: false,
      },

      ordre: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },

      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn("NOW"),
      },

      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn("NOW"),
      },
    });

    await queryInterface.addIndex("souhaits_echange", ["Id_articles"]);

    await queryInterface.addIndex(
      "souhaits_echange",
      ["Id_articles", "ordre"],
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("souhaits_echange");
  },
};