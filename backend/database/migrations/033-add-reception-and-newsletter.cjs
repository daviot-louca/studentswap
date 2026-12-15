"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    const propositions = await queryInterface.describeTable("propositions_troc");

    // Confirmation de réception par le demandeur
    // (il reçoit toujours l'article demandé)
    if (!propositions.reception_demandeur) {
      await queryInterface.addColumn("propositions_troc", "reception_demandeur", {
        type: Sequelize.STRING(20),
        allowNull: true,
      });
    }

    if (!propositions.reception_demandeur_at) {
      await queryInterface.addColumn("propositions_troc", "reception_demandeur_at", {
        type: Sequelize.DATE,
        allowNull: true,
      });
    }

    // Confirmation de réception par le propriétaire
    // (uniquement pour un échange : il reçoit l'article proposé)
    if (!propositions.reception_proprietaire) {
      await queryInterface.addColumn("propositions_troc", "reception_proprietaire", {
        type: Sequelize.STRING(20),
        allowNull: true,
      });
    }

    if (!propositions.reception_proprietaire_at) {
      await queryInterface.addColumn("propositions_troc", "reception_proprietaire_at", {
        type: Sequelize.DATE,
        allowNull: true,
      });
    }

    const messages = await queryInterface.describeTable("messages");

    if (!messages.type) {
      await queryInterface.addColumn("messages", "type", {
        type: Sequelize.STRING(30),
        allowNull: false,
        defaultValue: "text",
      });
    }

    const users = await queryInterface.describeTable("users");

    if (!users.newsletter_optin) {
      await queryInterface.addColumn("users", "newsletter_optin", {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      });
    }

    if (!users.newsletter_optin_at) {
      await queryInterface.addColumn("users", "newsletter_optin_at", {
        type: Sequelize.DATE,
        allowNull: true,
      });
    }
  },

  async down(queryInterface) {
    await queryInterface.removeColumn("users", "newsletter_optin_at");
    await queryInterface.removeColumn("users", "newsletter_optin");
    await queryInterface.removeColumn("messages", "type");
    await queryInterface.removeColumn("propositions_troc", "reception_proprietaire_at");
    await queryInterface.removeColumn("propositions_troc", "reception_proprietaire");
    await queryInterface.removeColumn("propositions_troc", "reception_demandeur_at");
    await queryInterface.removeColumn("propositions_troc", "reception_demandeur");
  },
};
