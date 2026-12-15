"use strict";

/*
 * Points Swap : lieux fixes du campus avec des créneaux fixes,
 * où les étudiants se retrouvent pour se remettre un objet.
 * Rendez-vous : un créneau d'un point Swap choisi par le donneur
 * pour une proposition acceptée.
 *
 * suspended_until : fin d'une suspension temporaire (modération ou
 * absences répétées). Le compte redevient actif à cette date.
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    const users = await queryInterface.describeTable("users");

    if (!users.suspended_until) {
      await queryInterface.addColumn("users", "suspended_until", {
        type: Sequelize.DATE,
        allowNull: true,
      });
    }

    await queryInterface.createTable("points_swap", {
      Id_points_swap: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true,
        defaultValue: Sequelize.literal("gen_random_uuid()"),
      },

      nom: {
        type: Sequelize.STRING(150),
        allowNull: false,
      },

      // Où se placer exactement : « devant l'entrée du RU Libération »
      lieu: {
        type: Sequelize.TEXT,
        allowNull: false,
      },

      Id_villes: {
        type: Sequelize.UUID,
        allowNull: true,
        references: { model: "villes", key: "Id_villes" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },

      // [{ jour: 1-7 (lundi = 1), debut: "12:00", fin: "13:30" }]
      creneaux: {
        type: Sequelize.JSONB,
        allowNull: false,
        defaultValue: [],
      },

      actif: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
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

    await queryInterface.createTable("rendez_vous", {
      Id_rendez_vous: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true,
        defaultValue: Sequelize.literal("gen_random_uuid()"),
      },

      Id_propositions_troc: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "propositions_troc", key: "Id_propositions_troc" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      Id_points_swap: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "points_swap", key: "Id_points_swap" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },

      debut: {
        type: Sequelize.DATE,
        allowNull: false,
      },

      fin: {
        type: Sequelize.DATE,
        allowNull: false,
      },

      // planifie | confirme | annule | termine | absence
      statut: {
        type: Sequelize.STRING(20),
        allowNull: false,
        defaultValue: "planifie",
      },

      confirme_demandeur_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      confirme_proprietaire_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      remis_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      // non_confirme | annule_demandeur | annule_proprietaire
      annule_raison: {
        type: Sequelize.STRING(30),
        allowNull: true,
      },

      Id_user_absent: {
        type: Sequelize.UUID,
        allowNull: true,
        references: { model: "users", key: "Id_users" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },

      absence_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      rappel_confirmation_at: {
        type: Sequelize.DATE,
        allowNull: true,
      },

      rappel_jour_at: {
        type: Sequelize.DATE,
        allowNull: true,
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

    await queryInterface.addIndex("rendez_vous", ["Id_propositions_troc"], {
      name: "idx_rendez_vous_proposition",
    });

    // Tâche de rappels : rendez-vous à venir encore actifs
    await queryInterface.addIndex("rendez_vous", ["statut", "debut"], {
      name: "idx_rendez_vous_statut_debut",
    });

    // Compteur d'absences sur 90 jours
    await queryInterface.addIndex("rendez_vous", ["Id_user_absent", "absence_at"], {
      name: "idx_rendez_vous_absent",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("rendez_vous");
    await queryInterface.dropTable("points_swap");
    await queryInterface.removeColumn("users", "suspended_until");
  },
};
