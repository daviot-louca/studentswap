import { Op } from "sequelize";

import {
  Article,
  PointSwap,
  PropositionTroc,
  RendezVous,
  Report,
  User,
  Ville,
} from "../../models/index.js";
import { clearAuthCache } from "../../middlewares/auth.middlewares.js";
import { createNotification } from "../aboutUsers/notifications/notifications.service.js";
import {
  emitPropositionUpdated,
  findPropositionConversationId,
  postAutomaticMessage,
} from "../articles/propositionTroc/propositionTroc.service.js";
import {
  formatParisDateTime,
  formatParisTime,
  parisDateTimeToDate,
} from "../../utils/parisTime.js";

/* ============================================================
   RÈGLES
   ============================================================ */

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

// Un rendez-vous se fixe au moins 3 h à l'avance, au plus 3 semaines
const MIN_DELAY = 3 * HOUR;
const MAX_DELAY = 21 * DAY;

// La confirmation de présence ouvre la veille (24 h avant)…
const CONFIRMATION_OPENS = DAY;
// … et se ferme 2 h avant : sans les deux confirmations, le RDV est annulé.
// Une annulation n'est plus possible après cette limite.
const CONFIRMATION_DEADLINE = 2 * HOUR;

// Rappel envoyé 1 h avant un rendez-vous confirmé
const DAY_REMINDER = HOUR;

// « L'autre personne est venue » possible 30 min avant le début
const MEETING_OPENS = 30 * MINUTE;

// Absence signalable 15 min après le début, jusqu'à 48 h après la fin
const ABSENCE_OPENS = 15 * MINUTE;
const ABSENCE_CLOSES = 2 * DAY;

// Anti-lapin : 3 absences en 90 jours => suspension 7 jours
const ABSENCE_WINDOW = 90 * DAY;
const ABSENCE_LIMIT = 3;
const ABSENCE_SUSPENSION = 7 * DAY;

const ACTIVE_STATUSES = ["planifie", "confirme"];

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const getDisplayName = (user, fallback) =>
  user?.pseudo ||
  [user?.prenom, user?.nom].filter(Boolean).join(" ") ||
  fallback;

const POINT_INCLUDE = {
  model: PointSwap,
  as: "pointSwap",
  attributes: ["Id_points_swap", "nom", "lieu", "creneaux"],
};

const PROPOSITION_INCLUDE = {
  model: PropositionTroc,
  as: "proposition",
  attributes: [
    "Id_propositions_troc",
    "Id_users",
    "Id_articles",
    "statut",
    "type",
    "reception_demandeur",
    "reception_proprietaire",
  ],
  include: [
    {
      model: Article,
      as: "article",
      attributes: ["Id_articles", "Id_users", "titre"],
    },
  ],
};

// Donneur = propriétaire de l'article demandé ; demandeur = auteur de la proposition
const getRoles = (proposition, userId) => {
  const ownerId = proposition?.article?.Id_users;
  const proposerId = proposition?.Id_users;

  return {
    ownerId,
    proposerId,
    isOwner: Boolean(userId) && userId === ownerId,
    isProposer: Boolean(userId) && userId === proposerId,
  };
};

const loadRendezVous = async (id) => {
  const rendezVous = await RendezVous.findByPk(id, {
    include: [POINT_INCLUDE, PROPOSITION_INCLUDE],
  });

  if (!rendezVous) {
    throw createError("Rendez-vous introuvable.", 404);
  }

  return rendezVous;
};

const assertParticipant = (rendezVous, userId) => {
  const roles = getRoles(rendezVous.proposition, userId);

  if (!roles.isOwner && !roles.isProposer) {
    throw createError("Vous ne participez pas à ce rendez-vous.", 403);
  }

  return roles;
};

// Adresse saisie par le vendeur (ou lieu de l'ancien point Swap)
const getAdresse = (rendezVous) =>
  rendezVous.adresse || rendezVous.pointSwap?.lieu || "";

const describeRendezVous = (rendezVous) =>
  `${formatParisDateTime(rendezVous.debut)}–${formatParisTime(rendezVous.fin)}`;

// Message dans la conversation de la proposition + notification aux personnes visées
const announce = async (rendezVous, { authorId, message, notify = [] }) => {
  const proposition = rendezVous.proposition;

  try {
    const conversationId = await findPropositionConversationId(
      proposition.Id_propositions_troc,
    );

    await postAutomaticMessage({
      conversationId,
      userId: authorId,
      contenu: message,
    });
  } catch (error) {
    console.error("Erreur message rendez-vous :", error?.message || error);
  }

  for (const { userId, type, contenu } of notify) {
    if (!userId) {
      continue;
    }

    try {
      await createNotification({
        userId,
        type,
        contenu,
        articleId: proposition.Id_articles,
      });
    } catch (error) {
      console.error("Erreur notification rendez-vous :", error?.message || error);
    }
  }

  // Les deux personnes voient le rendez-vous changer sans recharger
  await emitPropositionUpdated(proposition, { rendezVous: true });
};

/* ============================================================
   LECTURE
   ============================================================ */

export const getActivePointsSwapService = () =>
  PointSwap.findAll({
    where: { actif: true },
    attributes: ["Id_points_swap", "nom", "lieu", "creneaux", "Id_villes"],
    include: [
      {
        model: Ville,
        as: "ville",
        attributes: ["Id_villes", "nom"],
        required: false,
      },
    ],
    order: [["nom", "ASC"]],
  });

// Dernier rendez-vous d'une proposition (null si aucun)
export const getPropositionRendezVousService = async (propositionId, userId) => {
  const proposition = await PropositionTroc.findByPk(propositionId, {
    attributes: ["Id_propositions_troc", "Id_users"],
    include: [{ model: Article, as: "article", attributes: ["Id_users"] }],
  });

  if (!proposition) {
    throw createError("Proposition introuvable.", 404);
  }

  const { isOwner, isProposer } = getRoles(proposition, userId);

  if (!isOwner && !isProposer) {
    throw createError("Vous n'avez pas accès à cette proposition.", 403);
  }

  return RendezVous.findOne({
    where: { Id_propositions_troc: propositionId },
    include: [POINT_INCLUDE],
    order: [["created_at", "DESC"]],
  });
};

// Nombre d'absences (lapins) sur les 90 derniers jours
export const countRecentAbsences = (userId) =>
  RendezVous.count({
    where: {
      Id_user_absent: userId,
      absence_at: { [Op.gte]: new Date(Date.now() - ABSENCE_WINDOW) },
    },
  });

/* ============================================================
   CRÉATION : le vendeur choisit l'adresse, le jour et l'heure
   ============================================================ */

export const createRendezVousService = async (
  userId,
  { Id_propositions_troc, adresse, date, debut: heureDebut, fin: heureFin },
) => {
  const proposition = await PropositionTroc.findByPk(Id_propositions_troc, {
    include: [{ model: Article, as: "article", attributes: ["Id_articles", "Id_users", "titre"] }],
  });

  if (!proposition) {
    throw createError("Proposition introuvable.", 404);
  }

  const { isOwner, proposerId } = getRoles(proposition, userId);

  if (!isOwner) {
    throw createError("Seul le vendeur choisit le lieu du rendez-vous.", 403);
  }

  if (proposition.statut !== "acceptee") {
    throw createError("La proposition doit d'abord être acceptée.", 400);
  }

  const existing = await RendezVous.findOne({
    where: {
      Id_propositions_troc,
      statut: { [Op.in]: [...ACTIVE_STATUSES, "termine"] },
    },
    attributes: ["Id_rendez_vous", "statut"],
  });

  if (existing) {
    throw createError(
      existing.statut === "termine"
        ? "Cet échange est déjà terminé."
        : "Un rendez-vous est déjà prévu. Annule-le pour en choisir un autre.",
      409,
    );
  }

  const debut = parisDateTimeToDate(date, heureDebut);
  const fin = parisDateTimeToDate(date, heureFin);

  if (fin.getTime() - debut.getTime() > 4 * HOUR) {
    throw createError("Le rendez-vous dure au plus 4 heures.", 400);
  }
  const delay = debut.getTime() - Date.now();

  if (delay < MIN_DELAY) {
    throw createError("Choisis une heure dans plus de 3 heures.", 400);
  }

  if (delay > MAX_DELAY) {
    throw createError("Choisis une date dans les 3 prochaines semaines.", 400);
  }

  const now = new Date();

  const rendezVous = await RendezVous.create({
    Id_propositions_troc,
    adresse,
    debut,
    fin,
    statut: "planifie",
    created_at: now,
    updated_at: now,
  });

  const full = await loadRendezVous(rendezVous.Id_rendez_vous);

  const owner = await User.findByPk(userId, {
    attributes: ["Id_users", "pseudo", "prenom", "nom"],
  });

  await announce(full, {
    authorId: userId,
    message: `📍 Rendez-vous fixé : ${describeRendezVous(full)}.\n${getAdresse(full)}\n\nChacun confirme sa présence la veille, sinon le rendez-vous est annulé.`,
    notify: [
      {
        userId: proposerId,
        type: "rendez_vous_planifie",
        contenu: `${getDisplayName(owner, "Le vendeur")} te propose un rendez-vous : ${describeRendezVous(full)}.`,
      },
    ],
  });

  return full;
};

/* ============================================================
   CONFIRMATION DE PRÉSENCE (la veille)
   ============================================================ */

export const confirmRendezVousService = async (id, userId) => {
  const rendezVous = await loadRendezVous(id);
  const { isOwner, ownerId, proposerId } = assertParticipant(rendezVous, userId);

  if (!ACTIVE_STATUSES.includes(rendezVous.statut)) {
    throw createError("Ce rendez-vous n'est plus actif.", 400);
  }

  const now = Date.now();
  const debut = rendezVous.debut.getTime();

  if (now < debut - CONFIRMATION_OPENS) {
    throw createError("La confirmation ouvre la veille du rendez-vous.", 400);
  }

  if (now > debut - CONFIRMATION_DEADLINE) {
    throw createError("Le délai de confirmation est dépassé.", 400);
  }

  const field = isOwner ? "confirme_proprietaire_at" : "confirme_demandeur_at";

  if (rendezVous[field]) {
    return rendezVous;
  }

  rendezVous[field] = new Date();

  if (rendezVous.confirme_proprietaire_at && rendezVous.confirme_demandeur_at) {
    rendezVous.statut = "confirme";
  }

  rendezVous.updated_at = new Date();
  await rendezVous.save();

  const user = await User.findByPk(userId, {
    attributes: ["Id_users", "pseudo", "prenom", "nom"],
  });

  await announce(rendezVous, {
    authorId: userId,
    message:
      rendezVous.statut === "confirme"
        ? `✅ Présence confirmée. Rendez-vous maintenu : ${describeRendezVous(rendezVous)}.`
        : "✅ Je confirme ma présence au rendez-vous.",
    notify: [
      {
        userId: isOwner ? proposerId : ownerId,
        type: "rendez_vous_confirme",
        contenu: `${getDisplayName(user, "L'autre personne")} a confirmé sa présence au rendez-vous (${describeRendezVous(rendezVous)}).`,
      },
    ],
  });

  return rendezVous;
};

/* ============================================================
   ANNULATION (jusqu'à 2 h avant)
   ============================================================ */

export const cancelRendezVousService = async (id, userId) => {
  const rendezVous = await loadRendezVous(id);
  const { isOwner, ownerId, proposerId } = assertParticipant(rendezVous, userId);

  if (!ACTIVE_STATUSES.includes(rendezVous.statut)) {
    throw createError("Ce rendez-vous n'est plus actif.", 400);
  }

  if (Date.now() > rendezVous.debut.getTime() - CONFIRMATION_DEADLINE) {
    throw createError(
      "Trop tard pour annuler : le rendez-vous commence dans moins de 2 heures.",
      400,
    );
  }

  rendezVous.statut = "annule";
  rendezVous.annule_raison = isOwner ? "annule_proprietaire" : "annule_demandeur";
  rendezVous.updated_at = new Date();
  await rendezVous.save();

  const user = await User.findByPk(userId, {
    attributes: ["Id_users", "pseudo", "prenom", "nom"],
  });

  await announce(rendezVous, {
    authorId: userId,
    message: "❌ J'ai annulé le rendez-vous. Le vendeur peut proposer un nouveau rendez-vous.",
    notify: [
      {
        userId: isOwner ? proposerId : ownerId,
        type: "rendez_vous_annule",
        contenu: `${getDisplayName(user, "L'autre personne")} a annulé le rendez-vous (${describeRendezVous(rendezVous)}).`,
      },
    ],
  });

  return rendezVous;
};

/* ============================================================
   RENCONTRE : chacun confirme que l'autre est venu. La
   confirmation de réception de l'article s'ouvre ensuite.
   ============================================================ */

// Lieu validé (rendez-vous confirmé par les deux) et rencontre confirmée par les deux
export const isMeetingConfirmed = (rendezVous) =>
  Boolean(
    rendezVous &&
      ["confirme", "termine"].includes(rendezVous.statut) &&
      rendezVous.rencontre_demandeur_at &&
      rendezVous.rencontre_proprietaire_at,
  );

// Dernier rendez-vous de la proposition : la réception est-elle possible ?
export const canConfirmReception = async (propositionId) => {
  const rendezVous = await RendezVous.findOne({
    where: { Id_propositions_troc: propositionId },
    order: [["created_at", "DESC"]],
  });

  return isMeetingConfirmed(rendezVous);
};

// Termine le rendez-vous quand l'objet est remis et reçu des deux côtés
export const completeRendezVousIfDone = async (propositionId) => {
  const rendezVous = await RendezVous.findOne({
    where: { Id_propositions_troc: propositionId, statut: "confirme" },
    include: [PROPOSITION_INCLUDE],
  });

  if (!rendezVous?.remis_at) {
    return null;
  }

  const proposition = rendezVous.proposition;
  const received =
    proposition.reception_demandeur === "recue" &&
    (proposition.type !== "exchange" || proposition.reception_proprietaire === "recue");

  if (!received) {
    return rendezVous;
  }

  rendezVous.statut = "termine";
  rendezVous.updated_at = new Date();
  await rendezVous.save();

  return rendezVous;
};

export const confirmMeetingRendezVousService = async (id, userId) => {
  const rendezVous = await loadRendezVous(id);
  const { isOwner, ownerId, proposerId } = assertParticipant(rendezVous, userId);

  if (rendezVous.statut !== "confirme") {
    throw createError("Le lieu doit d'abord être validé par les deux.", 400);
  }

  const now = Date.now();

  if (now < rendezVous.debut.getTime() - MEETING_OPENS) {
    throw createError("Le rendez-vous n'a pas encore commencé.", 400);
  }

  if (now > rendezVous.fin.getTime() + ABSENCE_CLOSES) {
    throw createError("Le délai pour confirmer la rencontre est dépassé.", 400);
  }

  const field = isOwner ? "rencontre_proprietaire_at" : "rencontre_demandeur_at";

  if (rendezVous[field]) {
    return rendezVous;
  }

  rendezVous[field] = new Date();

  const bothMet = Boolean(
    rendezVous.rencontre_proprietaire_at && rendezVous.rencontre_demandeur_at,
  );

  // Les deux se sont vus : l'objet est considéré comme remis
  if (bothMet && !rendezVous.remis_at) {
    rendezVous.remis_at = new Date();
  }

  rendezVous.updated_at = new Date();
  await rendezVous.save();

  const user = await User.findByPk(userId, {
    attributes: ["Id_users", "pseudo", "prenom", "nom"],
  });

  await announce(rendezVous, {
    authorId: userId,
    message: bothMet
      ? "🤝 Rencontre confirmée par les deux. Vous pouvez maintenant confirmer la réception de l'article."
      : "👋 Je confirme que tu es bien venu(e) au rendez-vous.",
    notify: [
      {
        userId: isOwner ? proposerId : ownerId,
        type: "rendez_vous_rencontre",
        contenu: bothMet
          ? "Rencontre confirmée par les deux : tu peux confirmer la réception de l'article."
          : `${getDisplayName(user, "L'autre personne")} confirme que tu es venu(e) au rendez-vous. Confirme à ton tour que vous vous êtes vus.`,
      },
    ],
  });

  return rendezVous;
};

/* ============================================================
   ABSENCE (lapin)
   ============================================================ */

const suspendForAbsences = async (userId, absences) => {
  const user = await User.findByPk(userId, {
    attributes: ["Id_users", "status", "suspended_until"],
  });

  // Un compte banni ou déjà suspendu plus longtemps reste tel quel
  if (!user || user.status === "banned") {
    return null;
  }

  const suspendedUntil = new Date(Date.now() + ABSENCE_SUSPENSION);

  if (user.status === "suspended" && (!user.suspended_until || user.suspended_until > suspendedUntil)) {
    return null;
  }

  await user.update({
    status: "suspended",
    suspended_until: suspendedUntil,
    banned_reason: `${absences} absences à des rendez-vous en 90 jours.`,
  });

  clearAuthCache(userId);

  return suspendedUntil;
};

export const reportAbsenceService = async (id, userId) => {
  const rendezVous = await loadRendezVous(id);
  const { isOwner, ownerId, proposerId } = assertParticipant(rendezVous, userId);

  if (rendezVous.statut !== "confirme") {
    throw createError("Une absence se signale uniquement pour un rendez-vous confirmé.", 400);
  }

  const now = Date.now();

  if (now < rendezVous.debut.getTime() + ABSENCE_OPENS) {
    throw createError("Attends au moins 15 minutes après le début du créneau.", 400);
  }

  if (now > rendezVous.fin.getTime() + ABSENCE_CLOSES) {
    throw createError("Le délai pour signaler une absence est dépassé.", 400);
  }

  // Rencontre confirmée, objet remis ou reçu : la rencontre a bien eu lieu
  if (
    rendezVous[isOwner ? "rencontre_proprietaire_at" : "rencontre_demandeur_at"] ||
    rendezVous.remis_at ||
    rendezVous.proposition.reception_demandeur === "recue"
  ) {
    throw createError("L'échange a eu lieu : utilise « Signaler un problème » si besoin.", 400);
  }

  const absentId = isOwner ? proposerId : ownerId;

  rendezVous.statut = "absence";
  rendezVous.Id_user_absent = absentId;
  rendezVous.absence_at = new Date();
  rendezVous.updated_at = new Date();
  await rendezVous.save();

  const absences = await countRecentAbsences(absentId);

  await Report.create({
    motif: "Absence à un rendez-vous (lapin)",
    description: `Absence signalée au rendez-vous ${describeRendezVous(rendezVous)}. ${absences} absence(s) sur 90 jours.`,
    statut: "en_attente",
    Id_users: userId,
    Id_user_signale: absentId,
    Id_articles: rendezVous.proposition.Id_articles,
  });

  const suspendedUntil =
    absences >= ABSENCE_LIMIT ? await suspendForAbsences(absentId, absences) : null;

  const reporter = await User.findByPk(userId, {
    attributes: ["Id_users", "pseudo", "prenom", "nom"],
  });

  await announce(rendezVous, {
    authorId: userId,
    message: "🐰 Je n'ai vu personne au rendez-vous. Absence signalée à l'équipe Swapply. Le vendeur peut proposer un nouveau rendez-vous.",
    notify: [
      {
        userId: absentId,
        type: "rendez_vous_absence",
        contenu: suspendedUntil
          ? `${getDisplayName(reporter, "L'autre personne")} a signalé ton absence au rendez-vous. C'est ta ${absences}e absence en 90 jours : ton compte est suspendu 7 jours.`
          : `${getDisplayName(reporter, "L'autre personne")} a signalé ton absence au rendez-vous (${absences}/${ABSENCE_LIMIT} sur 90 jours). À ${ABSENCE_LIMIT}, ton compte est suspendu 7 jours.`,
      },
    ],
  });

  return rendezVous;
};

/* ============================================================
   TÂCHE PÉRIODIQUE : rappels, annulations, fin des suspensions
   ============================================================ */

export const runRendezVousReminders = async () => {
  const now = Date.now();

  // 1. La veille : demande de confirmation à ceux qui n'ont pas confirmé
  const toRemind = await RendezVous.findAll({
    where: {
      statut: "planifie",
      rappel_confirmation_at: null,
      debut: {
        [Op.lte]: new Date(now + CONFIRMATION_OPENS),
        [Op.gt]: new Date(now + CONFIRMATION_DEADLINE),
      },
    },
    include: [POINT_INCLUDE, PROPOSITION_INCLUDE],
  });

  for (const rendezVous of toRemind) {
    const { ownerId, proposerId } = getRoles(rendezVous.proposition);
    const deadline = formatParisTime(new Date(rendezVous.debut.getTime() - CONFIRMATION_DEADLINE));

    for (const [userId, confirmed] of [
      [ownerId, rendezVous.confirme_proprietaire_at],
      [proposerId, rendezVous.confirme_demandeur_at],
    ]) {
      if (!userId || confirmed) {
        continue;
      }

      try {
        await createNotification({
          userId,
          type: "rendez_vous_a_confirmer",
          contenu: `Confirme ta présence au rendez-vous (${describeRendezVous(rendezVous)}) avant ${deadline}, sinon il sera annulé.`,
          articleId: rendezVous.proposition.Id_articles,
        });
      } catch (error) {
        console.error("Erreur rappel confirmation :", error?.message || error);
      }
    }

    await rendezVous.update({ rappel_confirmation_at: new Date() });
  }

  // 2. 2 h avant : sans les deux confirmations, annulation automatique
  const unconfirmed = await RendezVous.findAll({
    where: {
      statut: "planifie",
      debut: { [Op.lte]: new Date(now + CONFIRMATION_DEADLINE) },
    },
    include: [POINT_INCLUDE, PROPOSITION_INCLUDE],
  });

  for (const rendezVous of unconfirmed) {
    const { ownerId, proposerId } = getRoles(rendezVous.proposition);

    await rendezVous.update({
      statut: "annule",
      annule_raison: "non_confirme",
      updated_at: new Date(),
    });

    const contenu = `Rendez-vous annulé : les deux présences n'ont pas été confirmées à temps (${describeRendezVous(rendezVous)}).`;

    await announce(rendezVous, {
      authorId: ownerId,
      message: `⌛ ${contenu} Le vendeur peut proposer un nouveau rendez-vous.`,
      notify: [
        { userId: ownerId, type: "rendez_vous_annule", contenu },
        { userId: proposerId, type: "rendez_vous_annule", contenu },
      ],
    });
  }

  // 3. 1 h avant un rendez-vous confirmé : rappel aux deux
  const upcoming = await RendezVous.findAll({
    where: {
      statut: "confirme",
      rappel_jour_at: null,
      debut: { [Op.lte]: new Date(now + DAY_REMINDER), [Op.gt]: new Date(now) },
    },
    include: [POINT_INCLUDE, PROPOSITION_INCLUDE],
  });

  for (const rendezVous of upcoming) {
    const { ownerId, proposerId } = getRoles(rendezVous.proposition);

    for (const userId of [ownerId, proposerId]) {
      try {
        await createNotification({
          userId,
          type: "rendez_vous_rappel",
          contenu: `Rappel : rendez-vous à ${formatParisTime(rendezVous.debut)} à l'adresse : ${getAdresse(rendezVous)}.`,
          articleId: rendezVous.proposition.Id_articles,
        });
      } catch (error) {
        console.error("Erreur rappel rendez-vous :", error?.message || error);
      }
    }

    await rendezVous.update({ rappel_jour_at: new Date() });
  }

  // 4. Fin des suspensions temporaires
  const expired = await User.findAll({
    where: {
      status: "suspended",
      suspended_until: { [Op.lte]: new Date(now) },
    },
    attributes: ["Id_users"],
  });

  for (const user of expired) {
    await user.update({ status: "active", suspended_until: null, banned_reason: null });
    clearAuthCache(user.Id_users);
  }
};
