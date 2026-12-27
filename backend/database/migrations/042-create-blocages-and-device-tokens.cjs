"use strict";

/*
 * App iOS :
 * - blocages : un membre bloque un autre membre (exigé par l'App Store) ;
 * - device_tokens : appareils qui reçoivent les notifications push (APNs).
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    const user = {
      type: Sequelize.UUID,
      allowNull: false,
      references: { model: "users", key: "Id_users" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    };
    const createdAt = {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
    };
    const id = {
      type: Sequelize.UUID,
      allowNull: false,
      primaryKey: true,
      defaultValue: Sequelize.literal("gen_random_uuid()"),
    };

    await queryInterface.createTable("blocages", {
      Id_blocages: id,
      Id_user_bloqueur: user,
      Id_user_bloque: user,
      created_at: createdAt,
    });
    await queryInterface.addIndex("blocages", ["Id_user_bloqueur", "Id_user_bloque"], {
      name: "idx_blocages_paire",
      unique: true,
    });
    await queryInterface.addIndex("blocages", ["Id_user_bloque"], {
      name: "idx_blocages_bloque",
    });

    await queryInterface.createTable("device_tokens", {
      Id_device_tokens: id,
      Id_users: user,
      token: { type: Sequelize.STRING(200), allowNull: false },
      environnement: {
        type: Sequelize.STRING(20),
        allowNull: false,
        defaultValue: "production",
      },
      created_at: createdAt,
    });
    await queryInterface.addIndex("device_tokens", ["token"], {
      name: "idx_device_tokens_token",
      unique: true,
    });
    await queryInterface.addIndex("device_tokens", ["Id_users"], {
      name: "idx_device_tokens_user",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("device_tokens");
    await queryInterface.dropTable("blocages");
  },
};
