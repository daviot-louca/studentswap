"use strict";

/*
 * Rencontre au point Swap : chaque personne confirme que l'autre
 * est bien venue. La confirmation de réception de l'article n'est
 * possible qu'après les deux confirmations.
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable("rendez_vous");

    if (!table.rencontre_demandeur_at) {
      await queryInterface.addColumn("rendez_vous", "rencontre_demandeur_at", {
        type: Sequelize.DATE,
        allowNull: true,
      });
    }

    if (!table.rencontre_proprietaire_at) {
      await queryInterface.addColumn("rendez_vous", "rencontre_proprietaire_at", {
        type: Sequelize.DATE,
        allowNull: true,
      });
    }
  },

  async down(queryInterface) {
    await queryInterface.removeColumn("rendez_vous", "rencontre_proprietaire_at");
    await queryInterface.removeColumn("rendez_vous", "rencontre_demandeur_at");
  },
};
