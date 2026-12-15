"use strict";

/*
 * 1. Rendez-vous : le vendeur saisit lui-même l'adresse de la remise.
 *    Le point Swap devient facultatif (anciens rendez-vous conservés).
 * 2. Utilisateurs : position GPS (navigateur) pour la recherche
 *    « autour de moi ».
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    const rendezVous = await queryInterface.describeTable("rendez_vous");

    if (!rendezVous.adresse) {
      await queryInterface.addColumn("rendez_vous", "adresse", {
        type: Sequelize.TEXT,
        allowNull: true,
      });
    }

    await queryInterface.changeColumn("rendez_vous", "Id_points_swap", {
      type: Sequelize.UUID,
      allowNull: true,
    });

    const users = await queryInterface.describeTable("users");

    if (!users.latitude) {
      await queryInterface.addColumn("users", "latitude", {
        type: Sequelize.DOUBLE,
        allowNull: true,
      });
    }

    if (!users.longitude) {
      await queryInterface.addColumn("users", "longitude", {
        type: Sequelize.DOUBLE,
        allowNull: true,
      });
    }

    if (!users.localisation_at) {
      await queryInterface.addColumn("users", "localisation_at", {
        type: Sequelize.DATE,
        allowNull: true,
      });
    }
  },

  async down(queryInterface) {
    await queryInterface.removeColumn("users", "localisation_at");
    await queryInterface.removeColumn("users", "longitude");
    await queryInterface.removeColumn("users", "latitude");
    await queryInterface.removeColumn("rendez_vous", "adresse");
  },
};
