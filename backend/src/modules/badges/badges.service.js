import { Op, QueryTypes } from "sequelize";

import sequelize from "../../config/database.js";
import {
  Abonnement,
  Article,
  ArticlePhoto,
  BadgeUtilisateur,
  Category,
  Notation,
  PropositionTroc,
  RendezVous,
  SubCategory,
  User,
  UserPhoto,
} from "../../models/index.js";
import { createNotification } from "../aboutUsers/notifications/notifications.service.js";
import { BADGES, BADGES_PAR_CODE, RARETES } from "./badges.catalog.js";
import { computeMetrics, evaluateBadges, parisParts } from "./badges.metrics.js";

const MAX_EN_AVANT = 3;

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const rang = (badge) => RARETES.indexOf(badge.rarete);

// Du plus rare au plus commun, puis dans l'ordre du catalogue
const parRarete = (a, b) => rang(b) - rang(a) || a.ordre - b.ordre;

const distanceKm = (a, b) => {
  if ([a?.latitude, a?.longitude, b?.latitude, b?.longitude].some((value) => value == null)) {
    return null;
  }
  const radians = (value) => (Number(value) * Math.PI) / 180;
  const dLat = radians(b.latitude - a.latitude);
  const dLon = radians(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radians(a.latitude)) * Math.cos(radians(b.latitude)) * Math.sin(dLon / 2) ** 2;

  return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
};

/* ============================================================
   FAITS : objets remis et reçus du membre
   ============================================================ */

const articleInclude = (as, required) => ({
  model: Article,
  as,
  required,
  attributes: ["Id_articles", "titre", "Id_users"],
  include: [
    {
      model: SubCategory,
      as: "subCategory",
      attributes: ["Id_subCategories"],
      required: false,
      include: [{ model: Category, as: "category", attributes: ["nom"], required: false }],
    },
    {
      model: ArticlePhoto,
      as: "photos",
      attributes: ["url", "ordre"],
      required: false,
      separate: true,
      order: [["ordre", "ASC"]],
    },
  ],
});

const loadPropositions = (userId) =>
  PropositionTroc.findAll({
    where: {
      statut: "acceptee",
      [Op.and]: [
        { [Op.or]: [{ Id_users: userId }, { "$article.Id_users$": userId }] },
        {
          [Op.or]: [
            { reception_demandeur: { [Op.ne]: null } },
            { reception_proprietaire: { [Op.ne]: null } },
          ],
        },
      ],
    },
    include: [articleInclude("article", true), articleInclude("articlePropose", false)],
    subQuery: false,
  });

const isExchange = (proposition) => proposition.type === "exchange";

// Objet remis et reçu : par les deux pour un échange
const isDone = (proposition) =>
  proposition.reception_demandeur === "recue" &&
  (!isExchange(proposition) || proposition.reception_proprietaire === "recue");

const receptionDate = (proposition) =>
  new Date(
    Math.max(
      ...[
        proposition.reception_demandeur_at,
        isExchange(proposition) ? proposition.reception_proprietaire_at : null,
        // Anciennes réceptions sans date
        proposition.reception_demandeur_at ? null : proposition.updated_at,
      ]
        .filter(Boolean)
        .map((value) => new Date(value).getTime()),
    ),
  );

const toObjet = (article, type) =>
  article && {
    id: article.Id_articles,
    titre: article.titre,
    photo: article.photos?.[0]?.url || null,
    categorie: article.subCategory?.category?.nom || null,
    type: type === "exchange" ? "troc" : "don",
  };

const loadRemises = async (userId) => {
  const propositions = await loadPropositions(userId);
  const done = propositions.filter(isDone);
  const autreIdOf = (proposition) =>
    proposition.Id_users === userId ? proposition.article.Id_users : proposition.Id_users;

  const [meetings, users] = await Promise.all([
    done.length
      ? RendezVous.findAll({
          where: {
            Id_propositions_troc: done.map((item) => item.Id_propositions_troc),
            remis_at: { [Op.ne]: null },
          },
          attributes: ["Id_propositions_troc", "remis_at"],
          raw: true,
        })
      : [],
    User.unscoped().findAll({
      where: { Id_users: [userId, ...new Set(done.map(autreIdOf))] },
      attributes: ["Id_users", "Id_villes", "latitude", "longitude"],
      raw: true,
    }),
  ]);

  const remisAt = new Map(meetings.map((item) => [item.Id_propositions_troc, item.remis_at]));
  const userById = new Map(users.map((item) => [item.Id_users, item]));
  const me = userById.get(userId);

  const remises = done.map((proposition) => {
    const isOwner = proposition.article.Id_users === userId;
    const echange = isExchange(proposition);
    const autreId = autreIdOf(proposition);
    const autre = userById.get(autreId);
    const demande = toObjet(proposition.article, proposition.type);
    const propose = echange ? toObjet(proposition.articlePropose, proposition.type) : null;
    const parti = isOwner ? demande : propose;

    return {
      date: remisAt.get(proposition.Id_propositions_troc) || receptionDate(proposition),
      demandeAt: proposition.created_at,
      type: echange ? "exchange" : "don",
      donne: isOwner || echange,
      categorie: parti?.categorie || null,
      autreId,
      autreVilleId: autre?.Id_villes || null,
      distanceKm: distanceKm(me, autre),
      parti,
      recu: isOwner ? propose : demande,
    };
  });

  // Problème signalé par l'autre personne sur un objet de ce membre
  const problemes = propositions
    .map((proposition) =>
      proposition.article.Id_users === userId
        ? proposition.reception_demandeur === "probleme" && proposition.reception_demandeur_at
        : proposition.reception_proprietaire === "probleme" &&
          proposition.reception_proprietaire_at,
    )
    .filter(Boolean);

  return { remises, problemes };
};

const count = async (sql, userId) => {
  const [row] = await sequelize.query(sql, {
    replacements: { userId },
    type: QueryTypes.SELECT,
  });
  return Number(row?.total) || 0;
};

// Rendez-vous où les deux se sont bien rencontrés
const countRendezVous = (userId) =>
  count(
    `SELECT COUNT(DISTINCT p."Id_propositions_troc") AS total
       FROM "rendez_vous" r
       JOIN "propositions_troc" p ON p."Id_propositions_troc" = r."Id_propositions_troc"
       JOIN "articles" a ON a."Id_articles" = p."Id_articles"
      WHERE (p."Id_users" = :userId OR a."Id_users" = :userId)
        AND r."rencontre_demandeur_at" IS NOT NULL
        AND r."rencontre_proprietaire_at" IS NOT NULL`,
    userId,
  );

// Réponses envoyées moins d'une heure après le message de l'autre
const countReponsesRapides = (userId) =>
  count(
    `SELECT COUNT(*) AS total FROM (
       SELECT m."Id_users" AS auteur, m."created_at" AS envoye,
              LAG(m."Id_users") OVER w AS precedent,
              LAG(m."created_at") OVER w AS recu
         FROM "messages" m
        WHERE m."Id_conversations" IN (
          SELECT "Id_conversations" FROM "conversationParticipants" WHERE "Id_users" = :userId
        )
       WINDOW w AS (PARTITION BY m."Id_conversations" ORDER BY m."created_at")
     ) suite
     WHERE auteur = :userId AND precedent <> :userId AND envoye - recu <= INTERVAL '1 hour'`,
    userId,
  );

const loadFacts = async (userId) => {
  const user = await User.findByPk(userId, {
    attributes: ["Id_users", "Id_villes", "created_at"],
  });

  if (!user) {
    throw createError("Utilisateur introuvable", 404);
  }

  const [
    { remises, problemes },
    photo,
    avisRecus,
    avis,
    articles,
    rendezVous,
    abonnes,
    reponsesRapides,
    rangMembre,
    objet10000,
  ] = await Promise.all([
    loadRemises(userId),
    UserPhoto.count({ where: { Id_users: userId } }),
    Notation.findAll({ where: { Id_users: userId }, attributes: ["note"], raw: true }),
    Notation.findAll({
      where: { Id_user_notateur: userId },
      attributes: ["created_at"],
      raw: true,
    }),
    Article.findAll({
      where: { Id_users: userId },
      attributes: ["Id_articles", "created_at"],
      include: [
        { model: ArticlePhoto, as: "photos", attributes: ["Id_photosArticle"], required: false },
      ],
    }),
    countRendezVous(userId),
    Abonnement.count({ where: { Id_user_suivi: userId } }),
    countReponsesRapides(userId),
    User.count({ where: { created_at: { [Op.lte]: user.created_at } } }),
    count(
      `SELECT COUNT(*) AS total FROM (
         SELECT "Id_users" FROM "articles" ORDER BY "created_at" OFFSET 9999 LIMIT 1
       ) dix_mille WHERE "Id_users" = :userId`,
      userId,
    ),
  ]);

  return {
    user: { villeId: user.Id_villes, photo: photo > 0, createdAt: user.created_at },
    remises,
    problemes,
    avisRecus,
    avisLaisses: avis.length,
    avisLaissesDates: avis.map((item) => item.created_at),
    annonces: articles.map((article) => ({
      date: article.created_at,
      photos: article.photos?.length || 0,
    })),
    rendezVous,
    abonnes,
    reponsesRapides,
    rang: rangMembre,
    objet10000: objet10000 > 0,
  };
};

/* ============================================================
   DÉBLOCAGE
   ============================================================ */

const syncBadges = async (userId) => {
  const [facts, rows] = await Promise.all([
    loadFacts(userId),
    BadgeUtilisateur.findAll({ where: { Id_users: userId }, raw: true }),
  ]);
  const owned = new Set(rows.map((row) => row.code));
  const { unlocked, values } = evaluateBadges(BADGES, computeMetrics(facts), owned);
  const nouveaux = [...unlocked].filter((code) => !owned.has(code));

  if (nouveaux.length) {
    // Deux requêtes en même temps : l'index unique évite les doublons
    await BadgeUtilisateur.bulkCreate(
      nouveaux.map((code) => ({ Id_users: userId, code })),
      { ignoreDuplicates: true },
    );
  }

  return {
    facts,
    values,
    nouveaux,
    rows: nouveaux.length
      ? await BadgeUtilisateur.findAll({ where: { Id_users: userId }, raw: true })
      : rows,
  };
};

const present = (badge, row, values) => {
  const cache = badge.secret && !row;

  return {
    code: cache ? `secret-${badge.ordre}` : badge.code,
    nom: cache ? "Badge secret" : badge.nom,
    regle: cache ? "À toi de le découvrir" : badge.regle,
    famille: badge.famille,
    rarete: badge.rarete,
    debloque: Boolean(row),
    debloqueAt: row?.created_at || null,
    nouveau: Boolean(row && !row.vu),
    enAvant: Boolean(row?.en_avant),
    objectif: cache ? null : badge.objectif,
    progression: cache
      ? null
      : row
        ? badge.objectif
        : Math.min(values?.[badge.mesure] || 0, badge.objectif),
  };
};

// Badges choisis, sinon les plus rares
const selection = (rows) => {
  const owned = rows
    .filter((row) => BADGES_PAR_CODE.has(row.code))
    .map((row) => ({ row, badge: BADGES_PAR_CODE.get(row.code) }))
    .sort((a, b) => parRarete(a.badge, b.badge));
  const choisis = owned.filter(({ row }) => row.en_avant);

  return (choisis.length ? choisis : owned).slice(0, MAX_EN_AVANT);
};

export const getMyBadgesService = async (userId) => {
  const { rows, values } = await syncBadges(userId);
  const byCode = new Map(rows.map((row) => [row.code, row]));

  return {
    total: BADGES.length,
    debloques: BADGES.filter(({ code }) => byCode.has(code)).length,
    enAvant: selection(rows).map(({ badge }) => badge.code),
    badges: BADGES.map((badge) => present(badge, byCode.get(badge.code), values)),
  };
};

// Profil public : seulement les badges obtenus, sans progression
export const getUserBadgesService = async (userId) => {
  const rows = await BadgeUtilisateur.findAll({ where: { Id_users: userId }, raw: true });
  const enAvant = selection(rows).map(({ badge }) => badge.code);
  const badges = rows
    .filter((row) => BADGES_PAR_CODE.has(row.code))
    .map((row) => ({ badge: BADGES_PAR_CODE.get(row.code), row }))
    .sort((a, b) => parRarete(a.badge, b.badge))
    .map(({ badge, row }) => ({ ...present(badge, row), nouveau: false }));

  return { total: BADGES.length, debloques: badges.length, enAvant, badges };
};

export const markBadgesSeenService = (userId) =>
  BadgeUtilisateur.update({ vu: true }, { where: { Id_users: userId, vu: false } });

export const setFeaturedBadgesService = async (userId, codes) => {
  const wanted = [...new Set(codes)];

  await sequelize.transaction(async (transaction) => {
    const owned = await BadgeUtilisateur.count({
      where: { Id_users: userId, code: wanted },
      transaction,
    });

    if (owned !== wanted.length) {
      throw createError("Tu n'as pas encore débloqué ce badge.", 400);
    }

    await BadgeUtilisateur.update(
      { en_avant: false },
      { where: { Id_users: userId }, transaction },
    );
    if (wanted.length) {
      await BadgeUtilisateur.update(
        { en_avant: true },
        { where: { Id_users: userId, code: wanted }, transaction },
      );
    }
  });
};

/*
 * Après une réception confirmée : une seule notification, même si
 * plusieurs badges tombent. Ne bloque jamais l'échange.
 */
export const refreshBadgesAfterExchange = async (userIds) => {
  for (const userId of [...new Set(userIds.filter(Boolean))]) {
    try {
      const { nouveaux } = await syncBadges(userId);
      if (!nouveaux.length) continue;

      const [best] = nouveaux.map((code) => BADGES_PAR_CODE.get(code)).sort(parRarete);
      const autres = nouveaux.length - 1;

      await createNotification({
        userId,
        type: "badge",
        contenu:
          autres > 0
            ? `Badge débloqué : ${best.nom}, et ${autres} autre${autres > 1 ? "s" : ""} !`
            : `Badge débloqué : ${best.nom} !`,
      });
    } catch (error) {
      console.error("Erreur calcul des badges :", error);
    }
  }
};

/* ============================================================
   RÉCAP DU MOIS
   ============================================================ */

// À partir du 25, le récap porte sur le mois en cours ; avant, sur le précédent
export const defaultRecapMonth = (now = new Date()) => {
  const { monthIndex, day } = parisParts(now);
  return day >= 25 ? monthIndex : monthIndex - 1;
};

const monthKey = (monthIndex) =>
  `${Math.floor(monthIndex / 12)}-${String((monthIndex % 12) + 1).padStart(2, "0")}`;

export const getRecapService = async (userId, mois) => {
  const monthIndex = mois
    ? Number(mois.slice(0, 4)) * 12 + Number(mois.slice(5)) - 1
    : defaultRecapMonth();

  const { facts, rows, values } = await syncBadges(userId);
  const remises = facts.remises
    .filter(({ date }) => parisParts(date).monthIndex === monthIndex)
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const objets = (key) =>
    remises
      .map((remise) => remise[key])
      .filter(Boolean)
      .map(({ id, titre, photo, type }) => ({ id, titre, photo, type }));

  const partis = objets("parti");
  const recus = objets("recu");
  const byCode = new Map(rows.map((row) => [row.code, row]));

  const [badgeDuMois] = BADGES.filter(({ code }) => {
    const row = byCode.get(code);
    return row && parisParts(row.created_at).monthIndex === monthIndex;
  }).sort(parRarete);

  // Le badge le plus proche : part restante la plus petite, puis le plus rare
  const [prochain] = BADGES.filter(
    ({ code, secret, mesure, objectif }) =>
      !secret && objectif > 1 && !byCode.has(code) && values[mesure] > 0,
  ).sort(
    (a, b) => values[b.mesure] / b.objectif - values[a.mesure] / a.objectif || parRarete(a, b),
  );

  return {
    mois: monthKey(monthIndex),
    vide: remises.length === 0,
    donnes: partis.filter(({ type }) => type === "don").length,
    echanges: partis.filter(({ type }) => type === "troc").length,
    partis,
    recus,
    badge: badgeDuMois ? present(badgeDuMois, byCode.get(badgeDuMois.code), values) : null,
    prochain: prochain ? present(prochain, null, values) : null,
  };
};
