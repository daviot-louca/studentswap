"use strict";

module.exports = {
  async up(queryInterface) {
    const now = new Date();

    const [users] = await queryInterface.sequelize.query(`
      SELECT "Id_users"
      FROM "users"
      ORDER BY "created_at" ASC
      LIMIT 3
    `);

    if (users.length === 0) {
      throw new Error(
        "Aucun utilisateur trouvé. Lance d'abord le seeder des utilisateurs.",
      );
    }

    const userIds = users.map((user) => user.Id_users);

    const [typeAnnonces] = await queryInterface.sequelize.query(`
      SELECT "Id_typeAnnonce", "nom"
      FROM "type_annonces"
      WHERE "actif" = true
    `);

    if (typeAnnonces.length === 0) {
      throw new Error(
        "Aucun type d'annonce trouvé. Lance d'abord le seeder des types d'annonce.",
      );
    }

    const typeAnnonceIds = {};

    typeAnnonces.forEach((typeAnnonce) => {
      typeAnnonceIds[typeAnnonce.nom] = typeAnnonce.Id_typeAnnonce;
    });

    const echangeId = typeAnnonceIds["Échange"];
    const donId = typeAnnonceIds["Don"];
    const quimporteId = typeAnnonceIds["qu'importe"];

    if (!echangeId || !donId || !quimporteId) {
      throw new Error(
        'Les types d\'annonce "Échange", "Don" et "qu\'importe" doivent exister.',
      );
    }

    await queryInterface.bulkInsert("articles", [
      {
        Id_articles: "90000000-0000-4000-8000-000000000001",
        titre: "Chaise de bureau ergonomique",
        description:
          "Chaise confortable avec dossier ergonomique, idéale pour travailler plusieurs heures.",
        Id_users: userIds[0],
        Id_subCategories: "60000000-0000-4000-8000-000000000001",
        Id_etatArticle: "70000000-0000-4000-8000-000000000002",
        Id_typeAnnonce: echangeId,
        created_at: now,
        updated_at: now,
      },

      {
        Id_articles: "90000000-0000-4000-8000-000000000002",
        titre: "Micro-ondes compact",
        description:
          "Micro-ondes fonctionnel et compact, parfait pour une cuisine étudiante.",
        Id_users: userIds[1 % userIds.length],
        Id_subCategories: "60000000-0000-4000-8000-000000000004",
        Id_etatArticle: "70000000-0000-4000-8000-000000000003",
        Id_typeAnnonce: donId,
        created_at: now,
        updated_at: now,
      },

      {
        Id_articles: "90000000-0000-4000-8000-000000000003",
        titre: "Bureau étudiant blanc",
        description:
          "Bureau compact avec espace de rangement, adapté à une petite chambre.",
        Id_users: userIds[2 % userIds.length],
        Id_subCategories: "60000000-0000-4000-8000-000000000003",
        Id_etatArticle: "70000000-0000-4000-8000-000000000002",
        Id_typeAnnonce: echangeId,
        created_at: now,
        updated_at: now,
      },

      {
        Id_articles: "90000000-0000-4000-8000-000000000004",
        titre: "Veste noire classique",
        description:
          "Veste noire polyvalente, portée quelques fois et conservée avec soin.",
        Id_users: userIds[1 % userIds.length],
        Id_subCategories: "60000000-0000-4000-8000-000000000006",
        Id_etatArticle: "70000000-0000-4000-8000-000000000003",
        Id_typeAnnonce: quimporteId,
        created_at: now,
        updated_at: now,
      },

      {
        Id_articles: "90000000-0000-4000-8000-000000000005",
        titre: "Chaise de bureau noire",
        description:
          "Chaise de bureau noire avec assise confortable pour les études.",
        Id_users: userIds[2 % userIds.length],
        Id_subCategories: "60000000-0000-4000-8000-000000000001",
        Id_etatArticle: "70000000-0000-4000-8000-000000000001",
        Id_typeAnnonce: donId,
        created_at: now,
        updated_at: now,
      },

      {
        Id_articles: "90000000-0000-4000-8000-000000000006",
        titre: "Micro-ondes blanc",
        description:
          "Petit micro-ondes blanc, simple à utiliser et en bon état.",
        Id_users: userIds[0],
        Id_subCategories: "60000000-0000-4000-8000-000000000004",
        Id_etatArticle: "70000000-0000-4000-8000-000000000002",
        Id_typeAnnonce: echangeId,
        created_at: now,
        updated_at: now,
      },

      {
        Id_articles: "90000000-0000-4000-8000-000000000007",
        titre: "Bureau en bois",
        description:
          "Bureau en bois clair avec une surface agréable pour travailler.",
        Id_users: userIds[0],
        Id_subCategories: "60000000-0000-4000-8000-000000000003",
        Id_etatArticle: "70000000-0000-4000-8000-000000000003",
        Id_typeAnnonce: donId,
        created_at: now,
        updated_at: now,
      },

      {
        Id_articles: "90000000-0000-4000-8000-000000000008",
        titre: "Veste en jean",
        description:
          "Veste en jean facile à porter au quotidien, en bon état.",
        Id_users: userIds[2 % userIds.length],
        Id_subCategories: "60000000-0000-4000-8000-000000000006",
        Id_etatArticle: "70000000-0000-4000-8000-000000000003",
        Id_typeAnnonce: echangeId,
        created_at: now,
        updated_at: now,
      },

      {
        Id_articles: "90000000-0000-4000-8000-000000000009",
        titre: "Chaise de bureau grise",
        description:
          "Chaise grise avec accoudoirs, pratique pour un espace de travail étudiant.",
        Id_users: userIds[1 % userIds.length],
        Id_subCategories: "60000000-0000-4000-8000-000000000001",
        Id_etatArticle: "70000000-0000-4000-8000-000000000003",
        Id_typeAnnonce: quimporteId,
        created_at: now,
        updated_at: now,
      },

      {
        Id_articles: "90000000-0000-4000-8000-000000000010",
        titre: "Micro-ondes avec plateau",
        description:
          "Micro-ondes fonctionnel avec plateau tournant, idéal pour un studio.",
        Id_users: userIds[2 % userIds.length],
        Id_subCategories: "60000000-0000-4000-8000-000000000004",
        Id_etatArticle: "70000000-0000-4000-8000-000000000004",
        Id_typeAnnonce: donId,
        created_at: now,
        updated_at: now,
      },

      {
        Id_articles: "90000000-0000-4000-8000-000000000011",
        titre: "Bureau avec tiroir",
        description:
          "Bureau étudiant avec tiroir de rangement, pratique et peu encombrant.",
        Id_users: userIds[1 % userIds.length],
        Id_subCategories: "60000000-0000-4000-8000-000000000003",
        Id_etatArticle: "70000000-0000-4000-8000-000000000002",
        Id_typeAnnonce: echangeId,
        created_at: now,
        updated_at: now,
      },

      {
        Id_articles: "90000000-0000-4000-8000-000000000012",
        titre: "Veste beige légère",
        description:
          "Veste légère beige adaptée au printemps et à l'automne.",
        Id_users: userIds[0],
        Id_subCategories: "60000000-0000-4000-8000-000000000006",
        Id_etatArticle: "70000000-0000-4000-8000-000000000002",
        Id_typeAnnonce: donId,
        created_at: now,
        updated_at: now,
      },

      {
        Id_articles: "90000000-0000-4000-8000-000000000013",
        titre: "Chaise de bureau avec accoudoirs",
        description:
          "Chaise avec accoudoirs réglables, adaptée aux longues sessions de travail.",
        Id_users: userIds[0],
        Id_subCategories: "60000000-0000-4000-8000-000000000001",
        Id_etatArticle: "70000000-0000-4000-8000-000000000002",
        Id_typeAnnonce: echangeId,
        created_at: now,
        updated_at: now,
      },

      {
        Id_articles: "90000000-0000-4000-8000-000000000014",
        titre: "Micro-ondes noir",
        description:
          "Micro-ondes noir en très bon état, parfait pour un logement étudiant.",
        Id_users: userIds[1 % userIds.length],
        Id_subCategories: "60000000-0000-4000-8000-000000000004",
        Id_etatArticle: "70000000-0000-4000-8000-000000000002",
        Id_typeAnnonce: quimporteId,
        created_at: now,
        updated_at: now,
      },

      {
        Id_articles: "90000000-0000-4000-8000-000000000015",
        titre: "Petit bureau étudiant",
        description:
          "Petit bureau facile à installer dans une chambre étudiante.",
        Id_users: userIds[2 % userIds.length],
        Id_subCategories: "60000000-0000-4000-8000-000000000003",
        Id_etatArticle: "70000000-0000-4000-8000-000000000004",
        Id_typeAnnonce: donId,
        created_at: now,
        updated_at: now,
      },

      {
        Id_articles: "90000000-0000-4000-8000-000000000016",
        titre: "Veste noire légère",
        description:
          "Veste noire légère, idéale pour les trajets quotidiens.",
        Id_users: userIds[1 % userIds.length],
        Id_subCategories: "60000000-0000-4000-8000-000000000006",
        Id_etatArticle: "70000000-0000-4000-8000-000000000001",
        Id_typeAnnonce: echangeId,
        created_at: now,
        updated_at: now,
      },

      {
        Id_articles: "90000000-0000-4000-8000-000000000017",
        titre: "Chaise confortable de travail",
        description:
          "Chaise confortable pour bureau, adaptée aux études et au télétravail.",
        Id_users: userIds[2 % userIds.length],
        Id_subCategories: "60000000-0000-4000-8000-000000000001",
        Id_etatArticle: "70000000-0000-4000-8000-000000000003",
        Id_typeAnnonce: quimporteId,
        created_at: now,
        updated_at: now,
      },

      {
        Id_articles: "90000000-0000-4000-8000-000000000018",
        titre: "Micro-ondes familial",
        description:
          "Micro-ondes avec grande capacité, encore parfaitement fonctionnel.",
        Id_users: userIds[0],
        Id_subCategories: "60000000-0000-4000-8000-000000000004",
        Id_etatArticle: "70000000-0000-4000-8000-000000000003",
        Id_typeAnnonce: donId,
        created_at: now,
        updated_at: now,
      },

      {
        Id_articles: "90000000-0000-4000-8000-000000000019",
        titre: "Bureau moderne",
        description:
          "Bureau moderne avec plateau spacieux pour ordinateur et cahiers.",
        Id_users: userIds[1 % userIds.length],
        Id_subCategories: "60000000-0000-4000-8000-000000000003",
        Id_etatArticle: "70000000-0000-4000-8000-000000000001",
        Id_typeAnnonce: echangeId,
        created_at: now,
        updated_at: now,
      },

      {
        Id_articles: "90000000-0000-4000-8000-000000000020",
        titre: "Veste kaki",
        description:
          "Veste kaki en bon état, pratique pour les sorties quotidiennes.",
        Id_users: userIds[2 % userIds.length],
        Id_subCategories: "60000000-0000-4000-8000-000000000006",
        Id_etatArticle: "70000000-0000-4000-8000-000000000003",
        Id_typeAnnonce: quimporteId,
        created_at: now,
        updated_at: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("articles", null, {});
  },
};