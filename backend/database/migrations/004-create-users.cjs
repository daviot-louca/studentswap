"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("users", {
      Id_users: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },

      pseudo: {
        type: Sequelize.STRING(100),
        allowNull: false,
        unique: true,
      },

      prenom: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },

      nom: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },

      email: {
        type: Sequelize.STRING(255),
        allowNull: false,
        unique: true,
      },

      motsDePasse: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      nbrConnexion: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },

      status: {
        type: Sequelize.ENUM(
          "active",
          "suspended",
          "banned",
        ),
        allowNull: false,
        defaultValue: "active",
      },

      banned_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      banned_reason: {
        type: Sequelize.STRING(500),
        allowNull: true,
      },

      terms_accepted_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      privacy_accepted_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      legal_version: {
        type: Sequelize.STRING(50),
        allowNull: true,
      },

      age_confirmed_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      Id_villes: {
        type: Sequelize.UUID,
        allowNull: true,

        references: {
          model: "villes",
          key: "Id_villes",
        },

        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },

      Id_roles: {
        type: Sequelize.UUID,
        allowNull: false,

        references: {
          model: "roles",
          key: "Id_roles",
        },

        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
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
      "users",
      ["status"],
    );

    await queryInterface.addIndex(
      "users",
      ["Id_roles"],
    );

    await queryInterface.addIndex(
      "users",
      ["Id_villes"],
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("users");

    // PostgreSQL peut conserver le type ENUM après
    // la suppression de la table. Sequelize gère
    // normalement le nettoyage lors du rollback.
  },
};