"use strict";

/*
 * Badges débloqués par membre. Le catalogue est dans le code
 * (src/modules/badges/badges.catalog.js) : seul le code du badge est stocké.
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("badges_utilisateurs", {
      Id_badges_utilisateurs: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true,
        defaultValue: Sequelize.literal("gen_random_uuid()"),
      },
      Id_users: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "users", key: "Id_users" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      code: { type: Sequelize.STRING(60), allowNull: false },
      // Écran « badge débloqué » déjà affiché
      vu: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      // Badge choisi pour le profil (3 au maximum)
      en_avant: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    });
    await queryInterface.addIndex("badges_utilisateurs", ["Id_users", "code"], {
      name: "idx_badges_utilisateurs_unique",
      unique: true,
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("badges_utilisateurs");
  },
};
