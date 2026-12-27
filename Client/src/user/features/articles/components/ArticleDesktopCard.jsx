import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeftRight, Gift, MapPin, Star } from "lucide-react";

import { useAuth } from "../../../../app/providers/useAuth";
import UserAvatar from "../../../shared/components/UserAvatar";
import { formatDistance } from "../../../shared/location/location";
import { getUserNotations } from "../../profile/api/profile.api";
import {
  getArticlePhotos,
  getExchangeItems,
  getTimeAgo,
} from "../utils/articleCard.utils";
import { getTypeLabel, isDonation } from "../utils/typeAnnonce.utils";

const PILL =
  "inline-flex items-center gap-1.5 rounded-full border-2 border-text px-3 py-1 text-xs font-bold text-text";

/*
 * Carte de l'accueil sur ordinateur : la photo à gauche et tout ce qu'il
 * faut pour se décider à droite, sans ouvrir l'annonce.
 */
function ArticleDesktopCard({ article }) {
  const { isAuthenticated } = useAuth();

  const photos = getArticlePhotos(article);
  const wishes = getExchangeItems(article);
  const owner = article?.user;
  const ownerId = owner?.Id_users;
  const city = owner?.ville?.nom;
  const typeName = article?.typeAnnonce?.nom;
  const isGift = isDonation(typeName);

  const [photoIndex, setPhotoIndex] = useState(0);
  // null : avis inconnus (visiteur sans compte, ou chargement en cours)
  const [ratings, setRatings] = useState(null);

  useEffect(() => {
    // Le serveur réserve les avis aux membres connectés
    if (!ownerId || !isAuthenticated) {
      return undefined;
    }

    let cancelled = false;

    getUserNotations(ownerId)
      .then((data) => {
        if (!cancelled && Array.isArray(data)) {
          setRatings(data.filter((rating) => Number(rating?.note) >= 1));
        }
      })
      .catch(() => {
        // Les avis sont un plus : la carte reste utilisable sans eux
      });

    return () => {
      cancelled = true;
    };
  }, [ownerId, isAuthenticated]);

  const average = ratings?.length
    ? ratings.reduce((total, rating) => total + Number(rating.note), 0) / ratings.length
    : null;

  const lastComment = ratings?.find((rating) => rating.commentaire)?.commentaire;
  const photo = photos[photoIndex] ?? photos[0];

  return (
    <article className="flex h-full w-full overflow-hidden rounded-3xl border-2 border-text bg-white shadow-[8px_8px_0_0_#0E0B1F]">
      <div className="relative w-[54%] shrink-0 border-r-2 border-text bg-background">
        {photo ? (
          <img
            src={photo}
            alt={article?.titre || "Photo de l'objet"}
            className="h-full w-full object-cover"
            draggable={false}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-4 text-muted">
            <img src="/images/Mascotte.webp" alt="" className="w-32" draggable={false} />
            <p className="text-sm font-bold">Pas de photo pour cet objet</p>
          </div>
        )}

        {photos.length > 1 && (
          <div className="absolute bottom-5 left-5 flex gap-2">
            {photos.slice(0, 5).map((url, index) => (
              <button
                key={url}
                type="button"
                onClick={() => setPhotoIndex(index)}
                aria-label={`Voir la photo ${index + 1}`}
                aria-pressed={index === photoIndex}
                className={`h-16 w-16 overflow-hidden rounded-xl border-text bg-white transition hover:-translate-y-0.5 ${
                  index === photoIndex ? "border-4" : "border-2"
                }`}
              >
                <img src={url} alt="" className="h-full w-full object-cover" draggable={false} />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-5 overflow-y-auto p-7 xl:p-8">
        <div className="flex flex-wrap gap-2">
          <span
            className={`${PILL} ${
              isGift ? "bg-rose" : typeName === "Échange" ? "bg-jaune" : "bg-white"
            }`}
          >
            {isGift ? <Gift size={14} strokeWidth={2.5} /> : <ArrowLeftRight size={14} strokeWidth={2.5} />}
            {getTypeLabel(typeName)}
          </span>

          {article?.etat?.nom && <span className={`${PILL} bg-white`}>{article.etat.nom}</span>}

          {(city || article?.distanceKm != null) && (
            <span className={`${PILL} bg-white`}>
              <MapPin size={14} strokeWidth={2.5} />
              {[formatDistance(article?.distanceKm), city].filter(Boolean).join(" · ")}
            </span>
          )}

          {article?.subCategory?.nom && (
            <span className={`${PILL} bg-vert`}>{article.subCategory.nom}</span>
          )}
        </div>

        <div>
          <h2 className="text-3xl font-bold leading-tight text-text [overflow-wrap:anywhere]">
            {article?.titre || "Article sans titre"}
          </h2>
          <p className="mt-1 text-sm text-muted">
            Publié {getTimeAgo(article?.createdAt || article?.created_at)}
          </p>
        </div>

        {article?.description && (
          <p className="whitespace-pre-line text-base leading-relaxed text-text [overflow-wrap:anywhere]">
            {article.description}
          </p>
        )}

        {!isGift && wishes.length > 0 && (
          <div className="rounded-2xl border-2 border-text bg-jaune/30 p-4">
            <p className="text-sm font-bold text-text">Recherche en échange</p>
            <p className="mt-0.5 text-base text-text [overflow-wrap:anywhere]">{wishes.join(", ")}</p>
          </div>
        )}

        {ownerId && (
          <Link
            to={`/users/${ownerId}`}
            className="flex items-center gap-3 rounded-2xl border-2 border-text bg-white p-3 shadow-[3px_3px_0_0_#0E0B1F] transition hover:-translate-y-0.5"
          >
            <UserAvatar
              name={owner?.pseudo}
              className="h-12 w-12 border-2 border-text text-lg"
            />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-base font-bold text-text">
                {owner?.pseudo || "Utilisateur"}
              </span>
              <span className="flex items-center gap-1 text-sm text-muted">
                {average === null ? (
                  ratings ? "Pas encore d'avis" : "Voir le profil"
                ) : (
                  <>
                    <Star size={14} className="text-amber-400" fill="currentColor" />
                    {average.toFixed(1).replace(".", ",")} ({ratings.length} avis)
                  </>
                )}
              </span>
            </span>
          </Link>
        )}

        {lastComment && (
          <div className="rounded-2xl bg-background p-4">
            <p className="text-sm font-bold text-muted">Avis d&apos;un membre</p>
            <p className="mt-0.5 line-clamp-3 text-base text-text">{lastComment}</p>
          </div>
        )}

        <Link
          to={`/articles/${article?.Id_articles}`}
          className="mt-auto text-sm font-bold text-bleu underline underline-offset-4"
        >
          Voir l&apos;annonce complète
        </Link>
      </div>
    </article>
  );
}

export default ArticleDesktopCard;
