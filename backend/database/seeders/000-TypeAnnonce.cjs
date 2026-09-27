"use strict";

const { randomUUID } = require("crypto");

module.exports = {
  async up(queryInterface) {
    const now = new Date();

    await queryInterface.bulkInsert("type_annonces", [
      {
        Id_typeAnnonce: randomUUID(),
        nom: "Échange",
        actif: true,
        created_at: now,
        updated_at: now,
      },

      {
        Id_typeAnnonce: randomUUID(),
        nom: "Don",
        actif: true,
        created_at: now,
        updated_at: now,
      },

      {
        Id_typeAnnonce: randomUUID(),
        nom: "qu'importe",
        actif: true,
        created_at: now,
        updated_at: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("type_annonces", {
      nom: ["Échange", "Don", "qu'importe"],
    });
  },
};
