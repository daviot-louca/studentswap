import { ChevronRight, Star } from "lucide-react";

function RatingStars({ value, size = 15 }) {
  const note = Number(value) || 0;

  return (
    <span className="inline-flex items-center gap-0.5 text-amber-400" aria-label={`${note} sur 5 étoiles`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          strokeWidth={2}
          fill={star <= note ? "currentColor" : "none"}
        />
      ))}
    </span>
  );
}

function normalizeRatings(value) {
  if (Array.isArray(value)) {
    return value;
  }

  if (Array.isArray(value?.data)) {
    return value.data;
  }

  if (Array.isArray(value?.notations)) {
    return value.notations;
  }

  if (Array.isArray(value?.rows)) {
    return value.rows;
  }

  return [];
}

function UserRatings({
  ratings = [],
  title = "Avis reçus",
  onOpen,
  showAll = false,
}) {
  const normalizedRatings = normalizeRatings(ratings)
    .filter((rating) => Number(rating?.note ?? rating?.rating) >= 1)
    .sort((ratingA, ratingB) => {
      const dateA = new Date(
        ratingA?.created_at || ratingA?.createdAt || 0,
      ).getTime();
      const dateB = new Date(
        ratingB?.created_at || ratingB?.createdAt || 0,
      ).getTime();

      return dateB - dateA;
    });

  const average = normalizedRatings.length
    ? normalizedRatings.reduce(
        (total, rating) => total + Number(rating.note ?? rating.rating),
        0,
      ) / normalizedRatings.length
    : 0;

  const visibleRatings = showAll
    ? normalizedRatings
    : normalizedRatings.slice(0, 1);

  const isClickable = Boolean(onOpen) && !showAll;

  const header = (
    <div className="flex w-full items-center justify-between gap-3 text-left">
      <div>
        <h2 className="font-display text-lg font-bold text-text">{title}</h2>
        <p className="mt-1 text-xs text-muted">
          {normalizedRatings.length
            ? `${normalizedRatings.length} avis reçu${normalizedRatings.length > 1 ? "s" : ""}`
            : "Aucun avis pour le moment"}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {normalizedRatings.length > 0 && (
          <div className="text-right">
            <p className="font-display text-xl font-bold text-text">
              {average.toFixed(1)}
              <span className="text-sm text-muted"> / 5</span>
            </p>
            <RatingStars value={Math.round(average)} />
          </div>
        )}

        {isClickable && normalizedRatings.length > 0 && (
          <ChevronRight size={18} className="text-muted" />
        )}
      </div>
    </div>
  );

  return (
    <section className="mt-6 rounded-3xl border-2 border-text bg-white p-4 shadow-[4px_4px_0_rgba(14,11,31,0.8)]">
      {isClickable ? (
        <button
          type="button"
          onClick={onOpen}
          disabled={!normalizedRatings.length}
          className="w-full text-left disabled:cursor-default"
          aria-label={`Voir tous les avis concernant ${title}`}
        >
          {header}
        </button>
      ) : (
        header
      )}

      {visibleRatings.length > 0 && (
        <div className="mt-4 space-y-3">
          {visibleRatings.map((rating) => {
            const reviewer = rating?.notateur;
            const reviewerName = reviewer?.pseudo || "Membre StudentSwap";

            return (
              <article
                key={rating.Id_notation || rating.id || `${rating.created_at}-${rating.note}`}
                className="rounded-2xl bg-background p-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-bold text-text">{reviewerName}</p>
                  <RatingStars value={rating.note ?? rating.rating} size={14} />
                </div>

                {(rating.commentaire || rating.comment) && (
                  <p className="mt-2 whitespace-pre-line text-sm leading-5 text-muted">
                    {rating.commentaire || rating.comment}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}

      {isClickable && normalizedRatings.length > 1 && (
        <p className="mt-3 text-center text-xs font-bold text-primary">
          Appuyer pour voir tous les avis
        </p>
      )}
    </section>
  );
}

export { RatingStars };
export default UserRatings;
