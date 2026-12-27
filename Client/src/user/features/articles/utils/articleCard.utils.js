/* Lecture des champs d'un article, partagée par les cartes téléphone et ordinateur. */

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:3000";

export function getTimeAgo(date) {
  if (!date) {
    return "";
  }

  const dateCreated = new Date(date);

  if (Number.isNaN(dateCreated.getTime())) {
    return "";
  }

  const now = new Date();
  const difference = now.getTime() - dateCreated.getTime();

  const seconds = Math.floor(difference / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);

  if (seconds < 60) {
    return "à l'instant";
  }

  if (minutes < 60) {
    return `il y a ${minutes} min`;
  }

  if (hours < 24) {
    return `il y a ${hours} h`;
  }

  if (days < 7) {
    return `il y a ${days} jour${days > 1 ? "s" : ""}`;
  }

  if (weeks < 5) {
    return `il y a ${weeks} semaine${weeks > 1 ? "s" : ""}`;
  }

  if (months < 12) {
    return `il y a ${months} mois`;
  }

  return `il y a ${years} an${years > 1 ? "s" : ""}`;
}

export function getPhotoUrl(photo) {
  if (!photo) {
    return null;
  }
  const rawUrl =
    typeof photo === "string"
      ? photo
      : photo?.url ||
      photo?.URL ||
      photo?.photo ||
      photo?.path ||
      photo?.src ||
      photo?.photo_url ||
      null;

  if (!rawUrl) {
    return null;
  }

  if (
    rawUrl.startsWith("http://") ||
    rawUrl.startsWith("https://") ||
    rawUrl.startsWith("blob:")
  ) {
    return rawUrl;
  }

  return `${API_URL}${rawUrl.startsWith("/") ? "" : "/"}${rawUrl}`;
}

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

  return photos
    .map((photo) => getPhotoUrl(photo))
    .filter(Boolean);
}

export function getExchangeItems(article) {
  const possibleValues = [
    article?.souhaitsEchange,
    article?.echangeContre,
    article?.echange_contre,
    article?.échangeContre,
    article?.contre,
    article?.contreArticles,
    article?.articlesEchanges,
    article?.articlesEchange,
    article?.articlesProposes,
    article?.propositions,
    article?.exchangeItems,
    article?.exchange_items,
  ];

  const value = possibleValues.find(
    (item) => item !== undefined && item !== null,
  );

  if (!value) {
    return [];
  }

  const values = Array.isArray(value) ? value : [value];

  return values
    .map((item) => {
      if (typeof item === "string") {
        return item.trim();
      }

      return (
        item?.texte ||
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
