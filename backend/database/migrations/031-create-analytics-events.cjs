"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("analytics_events", {
      Id_analytics_events: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },

      event: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },

      Id_users: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: "users",
          key: "Id_users",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },

      Id_articles: {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: "articles",
          key: "Id_articles",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },

      metadata: {
        type: Sequelize.JSONB,
        allowNull: true,
        defaultValue: {},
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

    await queryInterface.addIndex(
      "analytics_events",
      ["event"]
    );

    await queryInterface.addIndex(
      "analytics_events",
      ["Id_users"]
    );

    await queryInterface.addIndex(
      "analytics_events",
      ["Id_articles"]
    );

    await queryInterface.addIndex(
      "analytics_events",
      ["created_at"]
    );

    await queryInterface.addIndex(
      "analytics_events",
      ["event", "created_at"]
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("analytics_events");
  },
};