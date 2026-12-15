import { ArrowLeft, Heart, Share2 } from "lucide-react";

function ArticleDetailHeader({
  isFavorite,
  isFavoriteLoading,
  onBack,
  onFavorite,
  onShare,
  showFavorite = true,
}) {
  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-between px-5 pt-5">
      <button
        type="button"
        onClick={onBack}
        className="pointer-events-auto flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-text bg-white text-text shadow-[3px_4px_0_0_#0E0B1F] transition active:translate-y-0.5 active:shadow-none"
        aria-label="Retour"
      >
        <ArrowLeft size={23} strokeWidth={2.5} />
      </button>

      <div className="flex gap-3">
      <button
        type="button"
        onClick={onShare}
        className="pointer-events-auto flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-text bg-white text-text shadow-[3px_4px_0_0_#0E0B1F] transition active:translate-y-0.5 active:shadow-none"
        aria-label="Partager l'annonce"
      >
        <Share2 size={23} strokeWidth={2.5} />
      </button>

      {showFavorite && (
        <button
          type="button"
          onClick={onFavorite}
          disabled={isFavoriteLoading}
          className={`pointer-events-auto flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-text bg-white shadow-[3px_4px_0_0_#0E0B1F] transition active:translate-y-0.5 active:shadow-none disabled:cursor-not-allowed disabled:opacity-60 ${
            isFavorite ? "text-rose" : "text-text"
          }`}
          aria-label={
            isFavorite
              ? "Retirer des favoris"
              : "Ajouter aux favoris"
          }
        >
          <Heart
            size={23}
            strokeWidth={2.5}
            fill={isFavorite ? "currentColor" : "none"}
          />
        </button>
      )}
      </div>
    </header>
  );
}

export default ArticleDetailHeader;