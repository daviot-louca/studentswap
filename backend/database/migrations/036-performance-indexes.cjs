"use strict";

/*
 * Index pour les requêtes les plus fréquentes, afin qu'elles restent
 * rapides quand les tables grossissent :
 * - swipe : articles non vendus triés par date, articles d'un vendeur
 * - photos d'un article
 * - pastille des notifications non lues
 * - conversations d'un utilisateur (l'index unique existant commence
 *   par la conversation, il ne sert pas pour chercher par utilisateur)
 * - tags d'une sous-catégorie (page admin, ~90 000 tags)
 */
const INDEXES = [
  ['articles_est_vendu_created_at', 'articles (est_vendu, created_at DESC)'],
  ['articles_id_users', 'articles ("Id_users")'],
  ['articles_id_sub_categories', 'articles ("Id_subCategories")'],
  ['photos_article_id_articles', '"photosArticle" ("Id_articles", ordre)'],
  ['notifications_id_users_lu', 'notifications ("Id_users", lu)'],
  ['conversation_participants_id_users', '"conversationParticipants" ("Id_users")'],
  ['messages_conversation_unread', 'messages ("Id_conversations", lu)'],
  ['tags_id_sub_categories_nom', 'tags ("Id_subCategories", nom)'],
];

module.exports = {
  async up(queryInterface) {
    for (const [name, definition] of INDEXES) {
      await queryInterface.sequelize.query(
        `CREATE INDEX IF NOT EXISTS "${name}" ON ${definition}`,
      );
    }
  },

  async down(queryInterface) {
    for (const [name] of INDEXES) {
      await queryInterface.sequelize.query(
        `DROP INDEX IF EXISTS "${name}"`,
      );
    }
  },
};
