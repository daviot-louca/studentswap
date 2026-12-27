/*
 * Applique scripts/catalog-complements.data.js : renommages, déplacements, ajouts.
 * Ne supprime rien. Peut être relancé sans créer de doublons.
 *
 * Simulation (lecture seule) : node scripts/complete-catalog.js
 * Écriture                   : node scripts/complete-catalog.js --apply
 */
import "dotenv/config";
import crypto from "crypto";
import { pathToFileURL } from "url";

import sequelize from "../src/config/database.js";
import { Category, SubCategory, Tag } from "../src/models/index.js";
import {
  CATEGORY_RENAMES,
  SUB_CATEGORY_CHANGES,
  NEW_SUB_CATEGORIES,
  EXTRA_TAGS,
} from "./catalog-complements.data.js";

const normalize = (value) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

// Calcule les changements à partir de l'état lu en base, sans rien écrire
export const buildPlan = ({ categories, subCategories, tags }) => {
  const cats = categories.map((c) => ({ ...c }));
  const subs = subCategories.map((s) => ({ ...s }));
  const tagKeys = new Set(tags.map((x) => `${x.Id_subCategories}:${normalize(x.nom)}`));
  const plan = { renamedCategories: [], newCategories: [], changedSubs: [], newSubs: [], newTags: [] };

  const findCat = (nom) => cats.find((c) => normalize(c.nom) === normalize(nom));
  const findSub = (cat, nom) =>
    cat && subs.find((s) => s.Id_categories === cat.Id_categories && normalize(s.nom) === normalize(nom));
  const ensureCat = (nom) => {
    let cat = findCat(nom);
    if (!cat) {
      cat = { Id_categories: crypto.randomUUID(), nom };
      cats.push(cat);
      plan.newCategories.push(cat);
    }
    return cat;
  };
  const addTags = (sub, names) => {
    for (const nom of names) {
      const key = `${sub.Id_subCategories}:${normalize(nom)}`;
      if (tagKeys.has(key)) continue;
      tagKeys.add(key);
      plan.newTags.push({ Id_tags: crypto.randomUUID(), nom, Id_subCategories: sub.Id_subCategories });
    }
  };

  for (const [from, to] of Object.entries(CATEGORY_RENAMES)) {
    const cat = cats.find((c) => c.nom === from);
    if (cat) {
      plan.renamedCategories.push({ id: cat.Id_categories, from, to });
      cat.nom = to;
    }
  }

  for (const { from, to } of SUB_CATEGORY_CHANGES) {
    const source = findCat(from[0]);
    const sub = source && subs.find((s) => s.Id_categories === source.Id_categories && s.nom === from[1]);
    if (!sub) continue;
    const target = ensureCat(to[0]);
    const clash = findSub(target, to[1]);
    if (clash && clash !== sub) throw new Error(`« ${to.join(" / ")} » existe déjà`);
    sub.nom = to[1];
    sub.Id_categories = target.Id_categories;
    plan.changedSubs.push({ id: sub.Id_subCategories, from, to, nom: sub.nom, Id_categories: sub.Id_categories });
  }

  for (const [catName, entries] of Object.entries(NEW_SUB_CATEGORIES)) {
    const cat = ensureCat(catName);
    for (const [subName, names] of Object.entries(entries)) {
      let sub = findSub(cat, subName);
      if (!sub) {
        sub = { Id_subCategories: crypto.randomUUID(), nom: subName, Id_categories: cat.Id_categories };
        subs.push(sub);
        plan.newSubs.push(sub);
      }
      addTags(sub, names);
    }
  }

  for (const [catName, entries] of Object.entries(EXTRA_TAGS)) {
    for (const [subName, names] of Object.entries(entries)) {
      const sub = findSub(findCat(catName), subName);
      if (!sub) throw new Error(`Sous-catégorie introuvable : ${catName} / ${subName}`);
      addTags(sub, names);
    }
  }

  return { ...plan, cats, subs };
};

export const readCatalog = async (transaction) => {
  const options = { raw: true, transaction };
  return {
    categories: await Category.findAll({ ...options, attributes: ["Id_categories", "nom"] }),
    subCategories: await SubCategory.findAll({ ...options, attributes: ["Id_subCategories", "nom", "Id_categories"] }),
    tags: await Tag.findAll({ ...options, attributes: ["nom", "Id_subCategories"] }),
  };
};

const expectOne = ([count], label) => {
  if (count !== 1) throw new Error(`${label} : ${count} ligne(s) modifiée(s), attendu 1`);
};

const run = async () => {
  const apply = process.argv.includes("--apply");
  const transaction = await sequelize.transaction();

  try {
    const plan = buildPlan(await readCatalog(transaction));

    if (apply) {
      for (const c of plan.renamedCategories) {
        expectOne(await Category.update({ nom: c.to }, { where: { Id_categories: c.id, nom: c.from }, transaction }), c.from);
      }
      await Category.bulkCreate(plan.newCategories, { transaction });
      for (const s of plan.changedSubs) {
        expectOne(
          await SubCategory.update({ nom: s.nom, Id_categories: s.Id_categories }, { where: { Id_subCategories: s.id }, transaction }),
          s.from.join(" / "),
        );
      }
      await SubCategory.bulkCreate(plan.newSubs, { transaction });
      await Tag.bulkCreate(plan.newTags, { transaction });
      await transaction.commit();
    } else {
      await transaction.rollback();
    }

    console.log(
      `${apply ? "Appliqué" : "Simulation (rien écrit)"} : ${plan.renamedCategories.length} catégorie(s) renommée(s), ` +
        `${plan.changedSubs.length} sous-catégories renommées ou déplacées, ${plan.newCategories.length} catégories, ` +
        `${plan.newSubs.length} sous-catégories et ${plan.newTags.length} tags ajoutés.`,
    );
  } catch (error) {
    if (!transaction.finished) await transaction.rollback();
    console.error("Erreur, rien n'a été écrit :", error.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) run();
