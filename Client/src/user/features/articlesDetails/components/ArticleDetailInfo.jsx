import { useEffect, useState } from "react";
import {
  ArrowLeftRight,
  MapPin,
} from "lucide-react";
import { Link } from "react-router-dom";
import UserRatings from "../../profile/components/UserRatings";
import { getUserNotations } from "../../profile/api/profile.api";

function ArticleDetailInfo({
  title,
  description,
  category,
  subCategory,
  state,
  owner,
  ownerId,
  ownerPhoto,
  city,
  exchangeItems = [],
  ownerRatings = [],
  onOpenRatings,
}) {
  const [fetchedRatings, setFetchedRatings] = useState([]);

  const inlineRatings = Array.isArray(ownerRatings)
    ? ownerRatings
    : [];

  useEffect(() => {
    let cancelled = false;

    if (!ownerId || inlineRatings.length > 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFetchedRatings([]);

      return () => {
        cancelled = true;
      };
    }

    getUserNotations(ownerId)
      .then((ratings) => {
        if (!cancelled && Array.isArray(ratings)) {
          setFetchedRatings(ratings);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFetchedRatings([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [ownerId, inlineRatings.length]);

  const ratingsToDisplay =
    inlineRatings.length > 0
      ? inlineRatings
      : fetchedRatings;

  const normalizedExchangeItems =
    Array.isArray(exchangeItems)
      ? exchangeItems.filter(Boolean)
      : [];

  const ownerInitial =
    owner?.charAt(0)?.toUpperCase() || "U";

  return (
    <div className="relative z-10 -mt-7 rounded-t-4xl border bg-background px-5 pb-6 pt-5">
      {/* Badges */}
      <div className="flex flex-wrap gap-2">
        {state && (
          <span className="rounded-full border-2 border-text bg-white px-3 py-1 text-xs font-bold text-text">
            {state}
          </span>
        )}

        {city && (
          <span className="flex items-center gap-1 rounded-full border-2 border-text bg-white px-3 py-1 text-xs font-bold text-text">
            <MapPin
              size={13}
              strokeWidth={2.5}
            />

            {city}
          </span>
        )}

        {category && (
          <span className="rounded-full border-2 border-text bg-vert px-3 py-1 text-xs font-bold text-text">
            {category}
          </span>
        )}

        {subCategory && (
          <span className="rounded-full border-2 border-text bg-white px-3 py-1 text-xs font-bold text-text">
            {subCategory}
          </span>
        )}
      </div>

      {/* Titre */}
      <h1 className="mt-4 text-[28px] font-black leading-[1.1] tracking-[-0.04em] text-text">
        {title}
      </h1>

      {/* Propriétaire */}
      {ownerId ? (
        <Link
          to={`/users/${ownerId}`}
          className="mt-4 block"
        >
          <div className="flex items-center justify-between rounded-2xl border-2 border-text bg-white p-3 shadow-[3px_4px_0_0_#0E0B1F] transition-transform active:translate-y-0.5">
            <div className="flex min-w-0 items-center gap-3">
              {ownerPhoto ? (
                <img
                  src={ownerPhoto}
                  alt={owner || "Utilisateur"}
                  className="h-11 w-11 shrink-0 rounded-full border-2 border-text object-cover"
                />
              ) : (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-text bg-primary text-lg font-black">
                  {ownerInitial}
                </div>
              )}

              <div className="min-w-0">
                <p className="truncate text-sm font-black text-text">
                  {owner || "Utilisateur"}
                </p>

                <p className="text-xs text-muted">
                  Membre StudentSwap
                </p>
              </div>
            </div>
          </div>
        </Link>
      ) : (
        <div className="mt-4 flex items-center justify-between rounded-2xl border-2 border-text bg-white p-3 shadow-[3px_4px_0_0_#0E0B1F]">
          <div className="flex min-w-0 items-center gap-3">
            {ownerPhoto ? (
              <img
                src={ownerPhoto}
                alt={owner || "Utilisateur"}
                className="h-11 w-11 shrink-0 rounded-full border-2 border-text object-cover"
              />
            ) : (
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-text bg-primary text-lg font-black">
                {ownerInitial}
              </div>
            )}

            <div className="min-w-0">
              <p className="truncate text-sm font-black text-text">
                {owner || "Utilisateur"}
              </p>

              <p className="text-xs text-muted">
                Membre StudentSwap
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Avis */}
      <UserRatings
        ratings={ratingsToDisplay}
        title="Avis sur ce membre"
        onOpen={onOpenRatings}
      />

      {/* Description */}
      <div className="mt-5">
        <p className="whitespace-pre-line text-sm leading-6 text-text">
          {description}
        </p>
      </div>

      {/* Échanges recherchés */}
      {normalizedExchangeItems.length > 0 && (
        <section className="mt-5 rounded-3xl border-2 border-text bg-primary p-4 shadow-[3px_4px_0_0_#0E0B1F]">
          <div className="flex items-center gap-2">
            <ArrowLeftRight
              size={19}
              strokeWidth={2.5}
            />

            <h2 className="text-base font-black text-text">
              Ce que je cherche en échange
            </h2>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {normalizedExchangeItems.map(
              (item, index) => (
                <span
                  key={`${item}-${index}`}
                  className="rounded-full border-2 border-text bg-white px-3 py-2 text-xs font-bold text-text"
                >
                  {item}
                </span>
              ),
            )}
          </div>
        </section>
      )}
    </div>
  );
}

export default ArticleDetailInfo;