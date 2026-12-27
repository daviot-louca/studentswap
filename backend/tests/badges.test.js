import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import { randomUUID } from "crypto";

import app from "../src/app.js";
import {
  Article,
  BadgeUtilisateur,
  EtatArticle,
  Notification,
  PropositionTroc,
  RendezVous,
  Role,
  SubCategory,
  TypeAnnonce,
  User,
  Ville,
} from "../src/models/index.js";
import { BADGES } from "../src/modules/badges/badges.catalog.js";
import {
  computeMetrics,
  easterIndex,
  evaluateBadges,
  parisParts,
} from "../src/modules/badges/badges.metrics.js";
import { refreshBadgesAfterExchange } from "../src/modules/badges/badges.service.js";

const facts = (remises, extra = {}) => ({
  user: { villeId: "v1", photo: true, createdAt: "2026-01-10T10:00:00Z" },
  remises: remises.map((remise) => ({
    demandeAt: "2026-01-01T10:00:00Z",
    type: "don",
    donne: true,
    categorie: "Sport",
    autreId: "a",
    autreVilleId: "v2",
    distanceKm: null,
    ...remise,
  })),
  now: new Date("2026-12-27T12:00:00Z"),
  ...extra,
});

describe("BADGES : catalogue et calcul", () => {
  it("contient 200 badges uniques, avec autant de don que de troc", () => {
    expect(BADGES).toHaveLength(200);
    expect(new Set(BADGES.map(({ code }) => code)).size).toBe(200);
    const seuils = (famille) =>
      BADGES.filter((badge) => badge.famille === famille).map(({ objectif, rarete }) => [objectif, rarete]);
    expect(seuils("Don")).toEqual(seuils("Troc"));
  });

  it("calcule chaque mesure du catalogue", () => {
    const metrics = computeMetrics(facts([{ date: "2026-12-24T11:00:00Z" }]));
    const inconnues = BADGES.filter(
      ({ mesure }) =>
        !mesure.startsWith("categorie:") && !["badges", "familles"].includes(mesure) && !(mesure in metrics),
    );
    expect(inconnues).toEqual([]);
  });

  it("lit les dates en heure de Paris", () => {
    // 23 h 30 UTC le 13 février = 0 h 30 le 14 à Paris
    expect(computeMetrics(facts([{ date: "2026-02-13T23:30:00Z" }])).saintValentin).toBe(1);
    expect(parisParts("2026-07-14T22:30:00Z").day).toBe(15);
  });

  it("reconnaît les fêtes mobiles", () => {
    expect(easterIndex(2026)).toBe(Date.UTC(2026, 3, 5) / 86400000);
    expect(easterIndex(2027)).toBe(Date.UTC(2027, 2, 28) / 86400000);
    const on = (date) => computeMetrics(facts([{ date }]));
    expect(on("2026-02-17T12:00:00Z").mardiGras).toBe(1);
    expect(on("2026-04-06T12:00:00Z").paques).toBe(1);
    expect(on("2026-05-29T12:00:00Z").voisins).toBe(1);
    expect(on("2026-11-27T12:00:00Z").blackFriday).toBe(1);
    expect(on("2026-11-20T12:00:00Z").blackFriday).toBe(0);
    expect(on("2026-11-13T12:00:00Z").vendredi13).toBe(1);
    expect(on("2026-01-03T12:00:00Z").pleineLune).toBe(1);
    expect(on("2026-01-18T12:00:00Z").pleineLune).toBe(0);
  });

  it("ne compte un don que pour la personne qui donne", () => {
    const metrics = computeMetrics(facts([{ date: "2026-02-14T12:00:00Z", donne: false }]));
    expect(metrics.dons).toBe(0);
    expect(metrics.saintValentin).toBe(0);
  });

  it("compte les semaines et les mois de suite, même entre deux années", () => {
    const dates = ["2026-12-14", "2026-12-21", "2026-12-28", "2027-01-04"];
    const metrics = computeMetrics(facts(dates.map((day) => ({ date: `${day}T12:00:00Z` }))));
    expect(metrics.donsSemaines).toBe(4);
    expect(metrics.moisSuite).toBe(2);
  });

  it("remet la série sans problème à zéro après un problème", () => {
    const remises = [{ date: "2026-03-01T12:00:00Z" }, { date: "2026-05-01T12:00:00Z" }];
    expect(computeMetrics(facts(remises, { problemes: ["2026-04-01T12:00:00Z"] })).sansProbleme).toBe(1);
  });

  it("débloque les badges de collection et garde ceux déjà obtenus", () => {
    const familles = [...new Set(BADGES.map(({ famille }) => famille))].filter((nom) => nom !== "Secrets");
    const owned = new Set(familles.map((nom) => BADGES.find(({ famille }) => famille === nom).code));
    const { unlocked } = evaluateBadges(BADGES, {}, owned);
    expect(unlocked.has("alchimiste")).toBe(true);
    expect([...owned].every((code) => unlocked.has(code))).toBe(true);
  });
});

describe("BADGES : API", () => {
  const ids = { giver: randomUUID(), receiver: randomUUID() };
  const token = (id) => `Bearer ${jwt.sign({ id }, process.env.JWT_SECRET)}`;
  const get = (path, id = ids.giver) => request(app).get(path).set("Authorization", token(id));
  let articles;

  beforeAll(async () => {
    const [ville, subCategory, etat, type, role] = await Promise.all([
      Ville.findOne(),
      SubCategory.findOne(),
      EtatArticle.findOne(),
      TypeAnnonce.findOne(),
      Role.findOne({ where: { nom: "user" } }),
    ]);
    for (const [name, id] of Object.entries(ids)) {
      await User.create({
        Id_users: id,
        pseudo: `badge${name}${id.slice(0, 4)}`,
        prenom: "Test",
        nom: "Badge",
        email: `${id}@example.com`,
        motsDePasse: "x".repeat(60),
        Id_villes: ville.Id_villes,
        Id_roles: role.Id_roles,
        email_verified_at: new Date(),
      });
    }
    const create = (titre, owner) =>
      Article.create({
        titre,
        description: "Objet de test",
        Id_users: owner,
        Id_subCategories: subCategory.Id_subCategories,
        Id_etatArticle: etat.Id_etatArticle,
        Id_typeAnnonce: type.Id_typeAnnonce,
      });
    articles = [
      await create("Lampe", ids.giver),
      await create("Vélo", ids.giver),
      await create("Guitare", ids.receiver),
    ];
    const recu = new Date("2026-12-22T15:00:00Z");
    const base = {
      statut: "acceptee",
      Id_users: ids.receiver,
      reception_demandeur: "recue",
      reception_demandeur_at: recu,
      created_at: new Date("2026-12-21T15:00:00Z"),
    };
    const don = await PropositionTroc.create({ ...base, type: "don", Id_articles: articles[0].Id_articles });
    await PropositionTroc.create({
      ...base,
      type: "exchange",
      Id_articles: articles[1].Id_articles,
      Id_article_propose: articles[2].Id_articles,
      reception_proprietaire: "recue",
      reception_proprietaire_at: recu,
    });
    await RendezVous.create({
      Id_propositions_troc: don.Id_propositions_troc,
      adresse: "Place Stanislas",
      debut: recu,
      fin: recu,
      statut: "termine",
      remis_at: recu,
      rencontre_demandeur_at: recu,
      rencontre_proprietaire_at: recu,
    });
  });

  afterAll(async () => {
    await PropositionTroc.destroy({ where: { Id_users: ids.receiver } });
    await Article.destroy({ where: { Id_users: Object.values(ids) } });
    await Notification.destroy({ where: { Id_users: Object.values(ids) } });
    await User.destroy({ where: { Id_users: Object.values(ids) } });
  });

  it("refuse l'accès sans connexion", async () => {
    expect((await request(app).get("/api/badges")).status).toBe(401);
  });

  it("débloque les bons badges et montre la progression", async () => {
    const { status, body } = await get("/api/badges");
    expect(status).toBe(200);
    const byCode = new Map(body.data.badges.map((badge) => [badge.code, badge]));
    for (const code of ["premier-don", "premier-troc", "double-jeu", "traineau", "bon-voisin", "express"]) {
      expect(byCode.get(code), code).toMatchObject({ debloque: true, nouveau: true });
    }
    expect(byCode.get("super-donateur")).toMatchObject({ debloque: false, progression: 1, objectif: 10 });
    expect(body.data.enAvant).toHaveLength(3);
  });

  it("cache les badges secrets non obtenus", async () => {
    const { body } = await get("/api/badges");
    expect(JSON.stringify(body)).not.toContain("Chat noir");
  });

  it("ne donne pas de don à la personne qui reçoit", async () => {
    const { body } = await get("/api/badges", ids.receiver);
    const byCode = new Map(body.data.badges.map((badge) => [badge.code, badge]));
    expect(byCode.get("premier-don").debloque).toBe(false);
    expect(byCode.get("premier-troc").debloque).toBe(true);
  });

  it("supporte deux chargements en même temps", async () => {
    await BadgeUtilisateur.destroy({ where: { Id_users: ids.giver } });
    const results = await Promise.all([get("/api/badges"), get("/api/badges"), get("/api/badges")]);
    expect(results.map(({ status }) => status)).toEqual([200, 200, 200]);
  });

  it("construit le récap du mois", async () => {
    const { status, body } = await get("/api/badges/recap?mois=2026-12");
    expect(status).toBe(200);
    expect(body.data).toMatchObject({ mois: "2026-12", vide: false, donnes: 1, echanges: 1 });
    expect(body.data.partis.map(({ titre }) => titre).sort()).toEqual(["Lampe", "Vélo"]);
    expect(body.data.recus).toMatchObject([{ titre: "Guitare", type: "troc" }]);
    expect(body.data.prochain.debloque).toBe(false);
    expect((await get("/api/badges/recap?mois=2026-11")).body.data.vide).toBe(true);
    expect((await get("/api/badges/recap?mois=2026-13")).status).toBe(400);
  });

  it("met en avant uniquement des badges obtenus", async () => {
    const put = (codes) =>
      request(app)
        .put("/api/badges/en-avant")
        .set("Authorization", token(ids.giver))
        .set("X-Requested-With", "Swapply")
        .send({ codes });
    expect((await put(["dragon"])).status).toBe(400);
    expect((await put(["premier-don"])).status).toBe(200);
    const { body } = await get(`/api/badges/users/${ids.giver}`, ids.receiver);
    expect(body.data.enAvant).toEqual(["premier-don"]);
    expect(body.data.badges.every(({ debloque }) => debloque)).toBe(true);
  });

  it("envoie une seule notification pour plusieurs badges", async () => {
    await BadgeUtilisateur.destroy({ where: { Id_users: ids.giver } });
    await refreshBadgesAfterExchange([ids.giver]);
    await refreshBadgesAfterExchange([ids.giver]);
    expect(await Notification.count({ where: { Id_users: ids.giver, type: "badge" } })).toBe(1);
  });
});
