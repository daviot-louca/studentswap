/*
 * Ajoute au catalogue les catégories, sous-catégories et tags manquants.
 * N'efface et ne renomme rien. Peut être relancé sans créer de doublons.
 *
 * Simulation : node scripts/seed-catalog.js
 * Écriture   : node scripts/seed-catalog.js --apply
 */
import "dotenv/config";
import crypto from "crypto";

import sequelize from "../src/config/database.js";
import { Category, SubCategory, Tag } from "../src/models/index.js";
import {
  CATALOG,
  CATEGORY_COMMON_TAGS,
  DETECTION_TAGS,
  TAG_MODIFIERS,
  TAG_MULTIPLIER,
} from "./catalog.data.js";

const apply = process.argv.includes("--apply");

// "Téléphone" et "telephone" sont considérés comme identiques
const normalize = (value) =>
  value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();

const findByName = (items, name) =>
  items.find((item) => normalize(item.nom) === normalize(name));

// Variantes "tag + qualificatif" jusqu'à TAG_MULTIPLIER fois le nombre de tags de base
const generateTags = (subName, baseTags, commonTags) => {
  const target = baseTags.length * TAG_MULTIPLIER;
  const generated = [];

  for (const base of [subName, ...baseTags.filter((tag) => !commonTags.includes(tag))]) {
    for (const modifier of [...commonTags, ...TAG_MODIFIERS]) {
      if (normalize(base).includes(normalize(modifier))) {
        continue;
      }
      generated.push(`${base} ${modifier.toLowerCase()}`);
    }
  }

  return generated.slice(0, Math.max(target - baseTags.length, 0));
};

const run = async () => {
  const transaction = await sequelize.transaction();
  const stats = { categories: 0, subCategories: 0, tags: 0 };
  const now = new Date();

  try {
    const categories = await Category.findAll({ transaction });
    const subCategories = await SubCategory.findAll({ transaction });
    const tags = await Tag.findAll({ attributes: ["nom", "Id_subCategories"], transaction });

    const tagKeys = new Set(
      tags.map((tag) => `${tag.Id_subCategories}:${normalize(tag.nom)}`),
    );

    for (const [categoryName, subs] of Object.entries(CATALOG)) {
      let category = findByName(categories, categoryName);

      if (!category) {
        category = { Id_categories: crypto.randomUUID(), nom: categoryName };
        if (apply) {
          await Category.create({ ...category, created_at: now, updated_at: now }, { transaction });
        }
        categories.push(category);
        stats.categories += 1;
      }

      const commonTags = CATEGORY_COMMON_TAGS[categoryName] || [];

      for (const [subName, subTags] of Object.entries(subs)) {
        let sub = subCategories.find(
          (item) =>
            item.Id_categories === category.Id_categories &&
            normalize(item.nom) === normalize(subName),
        );

        if (!sub) {
          sub = {
            Id_subCategories: crypto.randomUUID(),
            nom: subName,
            Id_categories: category.Id_categories,
          };
          if (apply) {
            await SubCategory.create({ ...sub, created_at: now, updated_at: now }, { transaction });
          }
          subCategories.push(sub);
          stats.subCategories += 1;
        }

        const newTags = [];

        const baseTags = [...subTags, ...commonTags];

        const detectionTags = DETECTION_TAGS[categoryName]?.[subName] || [];

        for (const tagName of [
          ...baseTags,
          ...generateTags(subName, baseTags, commonTags),
          ...detectionTags,
        ]) {
          const key = `${sub.Id_subCategories}:${normalize(tagName)}`;

          if (tagKeys.has(key) || tagName.length > 100) {
            continue;
          }

          tagKeys.add(key);
          newTags.push({
            Id_tags: crypto.randomUUID(),
            nom: tagName,
            Id_subCategories: sub.Id_subCategories,
            created_at: now,
            updated_at: now,
          });
        }

        if (apply && newTags.length) {
          await Tag.bulkCreate(newTags, { transaction });
        }
        stats.tags += newTags.length;
      }
    }

    if (apply) {
      await transaction.commit();
    } else {
      await transaction.rollback();
    }

    console.log(
      `${apply ? "Ajouté" : "Simulation (rien écrit)"} : ${stats.categories} catégories, ${stats.subCategories} sous-catégories, ${stats.tags} tags.`,
    );
  } catch (error) {
    await transaction.rollback();
    console.error("Erreur import catalogue :", error.message, error.errors?.map((item) => `${item.path}=${item.value} : ${item.message}`));
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
};

run();
