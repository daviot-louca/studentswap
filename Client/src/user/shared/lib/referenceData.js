import client from "./api";

/*
 * Listes de référence (catégories, sous-catégories, états, types d'annonce,
 * régions, villes). Elles changent rarement : chargées une seule fois par
 * visite du site (jusqu'au rechargement de la page) et partagées entre le
 * menu des filtres et les formulaires d'article.
 */
let referenceDataPromise = null;

export const getReferenceData = () => {
  if (!referenceDataPromise) {
    referenceDataPromise = Promise.all([
      client.get("/categories"),
      client.get("/subCategories"),
      client.get("/etatArticle"),
      client.get("/typeAnnonce"),
      client.get("/regions"),
      client.get("/villes"),
    ])
      .then(
        ([
          categories,
          subCategories,
          etatArticle,
          typeAnnonce,
          regions,
          villes,
        ]) => ({
          categories,
          subCategories,
          etatArticle,
          typeAnnonce,
          regions,
          villes,
        }),
      )
      .catch((error) => {
        // En cas d'échec, le prochain appel réessaie
        referenceDataPromise = null;
        throw error;
      });
  }

  return referenceDataPromise;
};
