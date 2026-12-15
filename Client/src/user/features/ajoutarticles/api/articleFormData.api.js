import client from "../../../shared/lib/api";
import { getReferenceData } from "../../../shared/lib/referenceData";

/*
 * Listes du formulaire, prises dans le cache partagé
 * (aucune requête si le menu des filtres les a déjà chargées).
 */
export const getArticleFormData = async () => {
  const data = await getReferenceData();

  return [
    data.categories,
    data.subCategories,
    data.etatArticle,
    data.typeAnnonce,
  ];
};

/*
 * Sous-catégorie détectée d'après le titre et la description.
 * Les résultats sont gardés en mémoire : le même texte ne
 * déclenche jamais deux requêtes.
 */
const detectionCache = new Map();

export const detectSubCategory = async (titre, description) => {
  const key = `${titre}\n${description}`.toLowerCase();

  if (!detectionCache.has(key)) {
    const response = await client.get(
      "/articles/detect-subcategory",
      { params: { titre, description } },
    );

    detectionCache.set(key, response.data?.subCategory ?? null);
  }

  return detectionCache.get(key);
};
