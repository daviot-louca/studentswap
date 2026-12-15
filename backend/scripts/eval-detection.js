/*
 * Mesure la fiabilité de la détection automatique de sous-catégorie
 * sur le jeu de test scripts/detection.bench.js.
 *
 * node scripts/eval-detection.js             -> jeu de test
 * node scripts/eval-detection.js --holdout   -> jeu de contrôle (fiabilité réelle)
 */
import "dotenv/config";

import sequelize from "../src/config/database.js";
import { SubCategory } from "../src/models/index.js";
import { detectSubCategoryByTags } from "../src/modules/articles/article/article.service.js";
import { DETECTION_BENCH, DETECTION_HOLDOUT } from "./detection.bench.js";

const run = async () => {
  const subCategories = await SubCategory.findAll({ attributes: ["Id_subCategories", "nom"] });
  const names = new Map(subCategories.map((sub) => [sub.Id_subCategories, sub.nom]));

  let total = 0;
  let correct = 0;
  let empty = 0;
  const errors = [];

  const bench = process.argv.includes("--holdout") ? DETECTION_HOLDOUT : DETECTION_BENCH;

  for (const [expected, ads] of Object.entries(bench)) {
    for (const ad of ads) {
      const [titre, description = ""] = ad.split("::").map((part) => part.trim());
      const detectedId = await detectSubCategoryByTags(titre, description);
      const detected = names.get(detectedId) || null;

      total += 1;

      if (detected === expected) {
        correct += 1;
      } else {
        if (!detected) empty += 1;
        errors.push(`${expected.padEnd(32)} <- ${detected || "(aucune)"}  | ${titre}`);
      }
    }
  }

  console.log(errors.join("\n"));
  console.log(
    `\n${correct}/${total} correctes (${((correct / total) * 100).toFixed(1)} %), ${empty} sans détection`,
  );

  await sequelize.close();
};

run();
