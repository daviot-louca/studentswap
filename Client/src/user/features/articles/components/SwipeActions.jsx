function SwipeActions({
  onPass,
  onFavorite,
  onSwap,
  isFavorite = false,
}) {
  return (
    <div className="flex shrink-0 justify-center gap-6 pb-1 min-[360px]:gap-8">
      {/* Passer */}
      <button
        type="button"
        onClick={onPass}
        aria-label="Passer cet article"
        className="flex h-15 w-15 items-center justify-center rounded-full transition active:scale-95 pt-7"
      >
        <img
          src="/images/SVG/boutonPasser.svg"
          alt="croix"
          className="h-15 w-15"
        />
      </button>

      {/* Proposer un troc */}
      <button
        type="button"
        onClick={onSwap}
        aria-label="Proposer un échange"
        className="flex h-20 w-20 items-center justify-center rounded-full transition active:scale-95"
      >
        <img
          src="/images/SVG/boutonTroc.svg"
          alt="bouton proposer"
          className="h-20 w-20"
        />
      </button>

      {/* Favori */}
      <button
        type="button"
        onClick={onFavorite}
        aria-label={
          isFavorite
            ? "Retirer des favoris"
            : "Ajouter aux favoris"
        }
        className="flex h-15 w-15 items-center justify-center rounded-full transition active:scale-95 pt-7"
      >
        <img
          src={
            isFavorite
              ? "/images/SVG/boutonLikerActive.svg"
              : "/images/SVG/boutonLikerInactive.svg"
          }
          alt={
            isFavorite
              ? "Article liké"
              : "Article passé"
          }
          className="h-15 w-15"
        />
      </button>
    </div>
  );
}

export default SwipeActions;