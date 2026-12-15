"use strict";

/*
 * Un tag est unique par sous-catégorie (comme dans le modèle Tag.js),
 * pas sur tout le site : "Bois" doit pouvoir exister pour "Table"
 * et pour "Étagère".
 */
module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query(
      'ALTER TABLE tags DROP CONSTRAINT IF EXISTS "tags_nom_key"',
    );
    await queryInterface.sequelize.query(
      'DROP INDEX IF EXISTS "tags_nom_key"',
    );
    await queryInterface.sequelize.query(
      'CREATE UNIQUE INDEX IF NOT EXISTS "tags_nom_id_sub_categories" ON tags (nom, "Id_subCategories")',
    );
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query(
      'DROP INDEX IF EXISTS "tags_nom_id_sub_categories"',
    );
    await queryInterface.sequelize.query(
      'ALTER TABLE tags ADD CONSTRAINT "tags_nom_key" UNIQUE (nom)',
    );
  },
};
