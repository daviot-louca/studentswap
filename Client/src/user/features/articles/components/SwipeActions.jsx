import { ArrowLeftRight, Gift, Heart, X } from "lucide-react";

const DESKTOP_BUTTON =
  "flex h-14 items-center gap-3 rounded-2xl border-2 border-text px-6 text-base font-bold text-text shadow-[4px_4px_0_0_#0E0B1F] transition hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0_0_#0E0B1F] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-bleu";

function KeyHint({ children }) {
  return (
    <kbd
      aria-hidden="true"
      className="rounded-md border border-text/40 bg-white/70 px-1.5 py-0.5 font-sans text-xs font-bold"
    >
      {children}
    </kbd>
  );
}

function SwipeActions({
  onPass,
  onFavorite,
  onSwap,
  isFavorite = false,
  isGift = false,
  isDesktop = false,
}) {
  // Ordinateur : boutons avec texte et raccourci clavier (voir Home)
  if (isDesktop) {
    return (
      <div className="flex shrink-0 justify-center gap-4 pb-2 pt-3">
        <button
          type="button"
          onClick={onPass}
          aria-keyshortcuts="ArrowLeft"
          className={`${DESKTOP_BUTTON} bg-white`}
        >
          <X size={20} strokeWidth={2.5} />
          Passer
          <KeyHint>←</KeyHint>
        </button>

        <button
          type="button"
          onClick={onSwap}
          aria-keyshortcuts="ArrowRight"
          className={`${DESKTOP_BUTTON} ${isGift ? "bg-rose" : "bg-jaune"}`}
        >
          {isGift ? (
            <Gift size={20} strokeWidth={2.5} />
          ) : (
            <ArrowLeftRight size={20} strokeWidth={2.5} />
          )}
          {isGift ? "Demander le don" : "Proposer un troc"}
          <KeyHint>→</KeyHint>
        </button>

        <button
          type="button"
          onClick={onFavorite}
          aria-keyshortcuts="F"
          aria-pressed={isFavorite}
          className={`${DESKTOP_BUTTON} ${isFavorite ? "bg-vert" : "bg-white"}`}
        >
          <Heart
            size={20}
            strokeWidth={2.5}
            fill={isFavorite ? "currentColor" : "none"}
          />
          Favori
          <KeyHint>F</KeyHint>
        </button>
      </div>
    );
  }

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
