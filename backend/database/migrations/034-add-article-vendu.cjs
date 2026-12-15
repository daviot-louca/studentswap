"use strict";

/*
 * Article vendu : passe à true quand une proposition
 * sur l'article est acceptée. Un article vendu n'est plus
 * montré aux autres utilisateurs.
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    const articles = await queryInterface.describeTable("articles");

    if (!articles.est_vendu) {
      await queryInterface.addColumn("articles", "est_vendu", {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      });
    }

    if (!articles.vendu_at) {
      await queryInterface.addColumn("articles", "vendu_at", {
        type: Sequelize.DATE,
        allowNull: true,
      });
    }

    // Articles déjà concernés par une proposition acceptée
    await queryInterface.sequelize.query(`
      UPDATE articles
      SET est_vendu = true, vendu_at = NOW()
      WHERE "Id_articles" IN (
        SELECT "Id_articles" FROM propositions_troc WHERE statut = 'acceptee'
        UNION
        SELECT "Id_article_propose" FROM propositions_troc
        WHERE statut = 'acceptee' AND "Id_article_propose" IS NOT NULL
      )
    `);
  },

  async down(queryInterface) {
    await queryInterface.removeColumn("articles", "vendu_at");
    await queryInterface.removeColumn("articles", "est_vendu");
  },
};
