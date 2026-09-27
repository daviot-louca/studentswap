export function getArticlePhotos(article) {
  const photos =
    article?.photos ||
    article?.Photos ||
    article?.articlePhotos ||
    article?.ArticlePhotos ||
    article?.articlePhoto ||
    article?.ArticlePhoto ||
    [];

  if (!Array.isArray(photos)) {
    return [];
  }

  return photos;
}

export function getArticleTitle(article) {
  return (
    article?.titre ||
    article?.title ||
    article?.nom ||
    "Article sans titre"
  );
}

export function getArticleDescription(article) {
  return (
    article?.description ||
    article?.contenu ||
    article?.details ||
    article?.texte ||
    "Aucune description disponible."
  );
}

export function getArticleCategory(article) {
  const category =
    article?.category ||
    article?.Category ||
    article?.categorie ||
    article?.Categorie ||
    null;

  if (typeof category === "string") {
    return category;
  }

  return (
    category?.nom ||
    category?.libelle ||
    category?.label ||
    article?.categorieNom ||
    article?.categoryName ||
    ""
  );
}

export function getArticleSubCategory(article) {
  const subCategory =
    article?.subCategory ||
    article?.SubCategory ||
    article?.sousCategorie ||
    article?.sous_categorie ||
    null;

  if (typeof subCategory === "string") {
    return subCategory;
  }

  return (
    subCategory?.nom ||
    subCategory?.libelle ||
    subCategory?.label ||
    article?.nomSousCategorie ||
    article?.sousCategorieNom ||
    ""
  );
}

export function getArticleState(article) {
  const state =
    article?.etatArticle ||
    article?.EtatArticle ||
    article?.etat ||
    article?.Etat ||
    null;

  if (typeof state === "string") {
    return state;
  }

  return (
    state?.nom ||
    state?.libelle ||
    state?.label ||
    state?.libelle_etat ||
    ""
  );
}

export function getArticleCity(article) {
  const user =
    article?.user ||
    article?.User ||
    article?.utilisateur ||
    article?.Utilisateur ||
    article?.vendeur ||
    null;

  const city =
    user?.ville ||
    user?.Ville ||
    article?.ville ||
    article?.Ville ||
    null;

  if (typeof city === "string") {
    return city;
  }

  return city?.nom || city?.name || "";
}

export function getArticleOwner(article) {
  const user =
    article?.user ||
    article?.User ||
    article?.utilisateur ||
    article?.Utilisateur ||
    article?.vendeur ||
    null;

  if (user?.prenom && user?.nom) {
    return `${user.prenom} ${user.nom}`;
  }

  return (
    user?.pseudo ||
    user?.prenom ||
    user?.nom ||
    article?.pseudo ||
    article?.prenom ||
    article?.nom ||
    "Utilisateur"
  );
}

export function getArticleExchangeItems(article) {
  const possibleValues = [
    article?.echangeContre,
    article?.echange_contre,
    article?.échangeContre,
    article?.contre,
    article?.contreArticles,
    article?.articlesEchanges,
    article?.articlesEchange,
    article?.articlesProposes,
    article?.exchangeItems,
    article?.exchange_items,
    article?.propositions,
  ];

  const value = possibleValues.find(
    (item) =>
      item !== undefined &&
      item !== null,
  );

  if (!value) {
    return [];
  }

  const values = Array.isArray(value)
    ? value
    : [value];

  return values
    .map((item) => {
      if (typeof item === "string") {
        return item.trim();
      }

      return (
        item?.titre ||
        item?.title ||
        item?.nom ||
        item?.libelle ||
        item?.label ||
        item?.article?.titre ||
        item?.Article?.titre ||
        ""
      ).trim();
    })
    .filter(Boolean);
}