import { useNavigate } from "react-router-dom";
import { ArrowLeftRight } from "lucide-react";

import { formatDistance } from "../../../shared/location/location";

import {
  getArticlePhotos,
  getExchangeItems,
  getPhotoUrl,
  getTimeAgo,
} from "../utils/articleCard.utils";
import { getTypeLabel } from "../utils/typeAnnonce.utils";

function ArticleCard({ article }) {
  const data = article;
  const navigate = useNavigate();

  const isSeen =
    Boolean(data?.articleVu) ||
    Boolean(data?.articlesVus) ||
    Boolean(data?.isSeen);

  const isFavorite =
    Boolean(data?.isFavorite) ||
    Boolean(data?.isFavori) ||
    Boolean(data?.favori) ||
    Boolean(data?.favorite) ||
    Boolean(data?.isLiked) ||
    Boolean(data?.liked);

  if (isSeen && !isFavorite) {
    return null;
  }

  const photos = getArticlePhotos(data);

  const imageUrl =
    photos[0] ||
    getPhotoUrl(data?.image) ||
    getPhotoUrl(data?.photo);

  const user =
    data?.user ||
    data?.User ||
    data?.utilisateur ||
    data?.Utilisateur ||
    data?.vendeur ||
    null;

  const sellerName =
    user?.pseudo ||
    data?.pseudo ||
    "Utilisateur";

  const etat =
    data?.etatArticle ||
    data?.EtatArticle ||
    data?.etat ||
    data?.Etat ||
    null;

  const etatName =
    etat?.nom ||
    etat?.libelle ||
    etat?.label ||
    etat?.libelle_etat ||
    "État non renseigné";

  const typeAnnonce =
    data?.typeAnnonce ||
    data?.TypeAnnonce ||
    data?.type_annonce ||
    null;

  const typeAnnonceName =
    typeAnnonce?.nom ||
    typeAnnonce?.libelle ||
    typeAnnonce?.label ||
    "Type non renseigné";

  /*
   * Sous-catégorie
   */
  const subCategory =
    data?.subCategory ||
    data?.SubCategory ||
    data?.sousCategorie ||
    data?.sous_categorie ||
    null;

  const subCategoryName =
    typeof subCategory === "string"
      ? subCategory
      : subCategory?.nom ||
      subCategory?.libelle ||
      subCategory?.label ||
      data?.nomSousCategorie ||
      data?.sousCategorieNom ||
      "Sous-catégorie non renseignée";

  /*
   * Ville
   */
  const ville =
    user?.ville ||
    user?.Ville ||
    data?.ville ||
    data?.Ville ||
    null;

  const villeName =
    typeof ville === "string"
      ? ville
      : ville?.nom ||
      ville?.name ||
      "Ville non renseignée";

  /*
   * Articles souhaités en échange
   */
  const exchangeItems = getExchangeItems(data);

  const firstExchangeItem =
    exchangeItems[0] || null;

  const hasMultipleExchangeItems =
    exchangeItems.length > 1;
  const publishedAt =
    data?.createdAt ||
    data?.created_at ||
    data?.updatedAt ||
    data?.updated_at;

  const timeAgo = getTimeAgo(publishedAt);
  const handleViewArticle = (event) => {
    event.preventDefault();
    event.stopPropagation();

    const articleId = data?.Id_articles;

    if (!articleId) {
      console.error(
        "Impossible d'ouvrir l'article : Id_articles manquant",
        data,
      );

      return;
    }

    navigate(`/articles/${articleId}`);
  };

  const handleViewExchanges = (event) => {
    event.preventDefault();
    event.stopPropagation();

    const articleId = data?.Id_articles;

    if (!articleId) {
      console.error(
        "Impossible d'ouvrir les échanges : Id_articles manquant",
        data,
      );

      return;
    }

    navigate(`/articles/${articleId}`);
  };

  return (
    <article
      onClick={handleViewArticle}
      className="relative mx-auto w-full max-w-77.5 cursor-pointer select-none overflow-hidden rounded-2xl bg-white shadow-[5px_6px_0_5px_rgba(23,25,35,0.80)] transition active:scale-[0.98] md:max-w-[34rem] lg:max-w-[38rem]"
    >
      {/* Photo */}
      <div className="relative h-[clamp(7rem,32dvh,18rem)] w-full [@media(max-height:700px)]:h-[22dvh] overflow-hidden bg-black md:h-[min(25rem,40dvh)] lg:h-[min(28rem,45dvh)]">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={
              data?.titre ||
              "Photo de l'article"
            }
            className="h-full w-full object-cover"
            draggable={false}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-5xl">
            📦
          </div>
        )}

        {/* Ville (et distance si position connue) en haut à droite */}
        <div className="absolute right-3 top-3 max-w-[60%] truncate rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-text shadow-sm backdrop-blur-sm">
          {data?.distanceKm != null
            ? `📍 ${formatDistance(data.distanceKm)} · ${villeName}`
            : villeName}
        </div>
        <div className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-text shadow-sm backdrop-blur-sm">
          {timeAgo}
        </div>
      </div>

      {/* Informations */}
      <div className="p-4 [@media(max-height:700px)]:p-3">
        <h2 className="line-clamp-2 text-xl font-bold text-text md:text-2xl">
          {data?.titre ||
            "Article sans titre"}
        </h2>

        <div className="mt-2 flex flex-col gap-2">

          {/* Utilisateur + état */}
          <p className="truncate text-sm font-semibold text-text">
            {sellerName} · {etatName}
          </p>

          {/* Type d'annonce */}
          <div className="mt-1 flex items-center gap-2 text-sm font-semibold text-muted">
            <ArrowLeftRight
              size={16}
              strokeWidth={2.5}
            />

            {typeAnnonceName === "Échange" && firstExchangeItem
              ? "Échange contre"
              : getTypeLabel(typeAnnonce ? typeAnnonceName : null)}
          </div>

          {/* Article(s) recherché(s) */}
          {typeAnnonceName === "Échange" &&
            firstExchangeItem && (
              <button
                type="button"
                onClick={handleViewExchanges}
                className="mt-1 flex max-w-full items-center gap-1 text-left text-sm font-semibold text-text hover:underline"
                title="Voir tous les échanges possibles"
              >
                <span className="truncate">
                  {firstExchangeItem}
                </span>

                {hasMultipleExchangeItems && (
                  <span className="shrink-0 font-bold">
                    ...
                  </span>
                )}
              </button>
            )}

          {/* Sous-catégorie */}
          <div className="flex items-center gap-3">
            <p className="mt-1 rounded-2xl border px-2 py-1 text-sm font-bold bg-vert">
              {subCategoryName}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}

export default ArticleCard;
