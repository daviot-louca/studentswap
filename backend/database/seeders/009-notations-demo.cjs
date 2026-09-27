"use strict";

const notationIds = [
  "f1000000-0000-4000-8000-000000000001",
  "f1000000-0000-4000-8000-000000000002",
  "f1000000-0000-4000-8000-000000000003",
  "f1000000-0000-4000-8000-000000000004",
  "f1000000-0000-4000-8000-000000000005",
  "f1000000-0000-4000-8000-000000000006",
  "f1000000-0000-4000-8000-000000000007",
  "f1000000-0000-4000-8000-000000000008",
  "f1000000-0000-4000-8000-000000000009",
  "f1000000-0000-4000-8000-000000000010",
  "f1000000-0000-4000-8000-000000000011",
  "f1000000-0000-4000-8000-000000000012",
  "f1000000-0000-4000-8000-000000000013",
  "f1000000-0000-4000-8000-000000000014",
  "f1000000-0000-4000-8000-000000000015",
];

const userIds = {
  testeur: "20000000-0000-4000-8000-000000000002",
  nancomcy: "80000000-0000-4000-8000-000000000002",
  zarbi: "80000000-0000-4000-8000-000000000003",
};

module.exports = {
  async up(queryInterface) {
    const now = Date.now();
    const ratings = [
      {
        target: userIds.zarbi,
        reviewer: userIds.nancomcy,
        note: 5,
        commentaire: "Échange sérieux et rapide, je recommande.",
      },
      {
        target: userIds.zarbi,
        reviewer: userIds.testeur,
        note: 4,
        commentaire: "Article conforme et rendez-vous ponctuel.",
      },
      {
        target: userIds.zarbi,
        reviewer: userIds.nancomcy,
        note: 5,
        commentaire: "Très bon échange, personne agréable.",
      },
      {
        target: userIds.zarbi,
        reviewer: userIds.testeur,
        note: 4,
        commentaire: "Tout s'est bien passé.",
      },
      {
        target: userIds.zarbi,
        reviewer: userIds.nancomcy,
        note: 5,
        commentaire: "Réponse rapide et transaction simple.",
      },
      {
        target: userIds.zarbi,
        reviewer: userIds.testeur,
        note: 3,
        commentaire: "Bon échange dans l'ensemble.",
      },
      {
        target: userIds.nancomcy,
        reviewer: userIds.zarbi,
        note: 5,
        commentaire: "Très bonne communication.",
      },
      {
        target: userIds.nancomcy,
        reviewer: userIds.testeur,
        note: 4,
        commentaire: "Personne fiable et sympathique.",
      },
      {
        target: userIds.nancomcy,
        reviewer: userIds.zarbi,
        note: 4,
        commentaire: "Échange facile à organiser.",
      },
      {
        target: userIds.nancomcy,
        reviewer: userIds.testeur,
        note: 5,
        commentaire: "Je recommande sans hésiter.",
      },
      {
        target: userIds.testeur,
        reviewer: userIds.zarbi,
        note: 5,
        commentaire: "Merci pour cet échange, tout était parfait.",
      },
      {
        target: userIds.testeur,
        reviewer: userIds.nancomcy,
        note: 4,
        commentaire: "Très bon contact.",
      },
      {
        target: userIds.testeur,
        reviewer: userIds.zarbi,
        note: 5,
        commentaire: "Rapide et efficace.",
      },
      {
        target: userIds.testeur,
        reviewer: userIds.nancomcy,
        note: 3,
        commentaire: "Échange correct.",
      },
      {
        target: userIds.zarbi,
        reviewer: userIds.testeur,
        note: 5,
        commentaire: "Dernier échange excellent.",
      },
    ];

    await queryInterface.bulkInsert(
      "notation",
      ratings.map((rating, index) => ({
        Id_notation: notationIds[index],
        note: rating.note,
        commentaire: rating.commentaire,
        Id_users: rating.target,
        Id_user_notateur: rating.reviewer,
        Id_propositions_troc: null,
        created_at: new Date(now - (ratings.length - index) * 60 * 60 * 1000),
        updated_at: new Date(now - (ratings.length - index) * 60 * 60 * 1000),
      })),
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("notation", {
      Id_notation: notationIds,
    });
  },
};
