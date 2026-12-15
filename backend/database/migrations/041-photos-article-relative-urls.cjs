"use strict";

/*
 * Les photos d'articles étaient stockées en URL absolue
 * (https://ancien-domaine/uploads/articles/x.jpg) : un changement
 * de nom de domaine les cassait. On ne garde que le chemin relatif.
 */
module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query(`
      UPDATE "photosArticle"
      SET url = regexp_replace(url, '^https?://[^/]+(/uploads/)', '\\1')
      WHERE url ~ '^https?://[^/]+/uploads/'
    `);
  },

  // Pas de retour arrière : le chemin relatif fonctionne avec tout domaine
  async down() {},
};
