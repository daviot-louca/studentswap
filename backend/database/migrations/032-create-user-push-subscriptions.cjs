"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("user_push_subscriptions", {
      Id_user_push_subscriptions: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true,
        defaultValue: Sequelize.literal("gen_random_uuid()"),
      },

      Id_users: {
        type: Sequelize.UUID,
        allowNull: false,

        references: {
          model: "users",
          key: "Id_users",
        },

        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      endpoint: {
        type: Sequelize.TEXT,
        allowNull: false,
      },

      p256dh: {
        type: Sequelize.TEXT,
        allowNull: false,
      },

      auth: {
        type: Sequelize.TEXT,
        allowNull: false,
      },

      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },

      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    });

    await queryInterface.addIndex("user_push_subscriptions", ["Id_users"], {
      name: "idx_user_push_subscriptions_user",
    });

    await queryInterface.addIndex("user_push_subscriptions", ["endpoint"], {
      name: "idx_user_push_subscriptions_endpoint",
      unique: true,
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("user_push_subscriptions");
  },
};
