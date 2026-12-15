import {
  ArrowLeftRight,
  Pencil,
  Flag,
} from "lucide-react";

function ArticleDetailActions({
  onProposal,
  onReport,
  isDonation = false,
  isOwner = false,
  isSold = false,
  onEdit,
}) {
  // Article vendu : plus aucune action possible
  if (isSold) {
    return (
      <div className="fixed inset-x-0 bottom-16 z-40 border-t-2 border-text bg-white/95 px-3 py-2 safe-area-bottom backdrop-blur sm:px-5 md:bottom-0 md:left-[92px] md:right-0 md:py-3 lg:left-64 lg:mx-auto lg:max-w-4xl lg:rounded-2xl lg:border-2">
        <div className="flex h-12 w-full items-center justify-center rounded-2xl border-2 border-text bg-vert text-sm font-black uppercase tracking-wide text-text md:h-14">
          Vendu
        </div>
      </div>
    );
  }

  // Sa propre annonce : on la modifie, on ne se l'échange pas
  if (isOwner) {
    return (
      <div className="fixed inset-x-0 bottom-16 z-40 border-t-2 border-text bg-white/95 px-3 py-2 safe-area-bottom backdrop-blur sm:px-5 md:bottom-0 md:left-[92px] md:right-0 md:py-3 lg:left-64 lg:mx-auto lg:max-w-4xl lg:rounded-2xl lg:border-2">
        <button
          type="button"
          onClick={onEdit}
          className="flex h-12 w-full items-center justify-center gap-1.5 rounded-2xl border-2 border-text bg-jaune px-3 text-xs font-black text-text shadow-[3px_4px_0_0_#0E0B1F] transition active:translate-y-0.5 active:shadow-none md:h-14 md:gap-2 md:px-4 md:text-sm"
        >
          <Pencil
            size={19}
            strokeWidth={2.5}
          />
          Modifier mon annonce
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-x-0 bottom-16 z-40 border-t-2 border-text bg-white/95 px-3 py-2 safe-area-bottom backdrop-blur sm:px-5 md:bottom-0 md:left-[92px] md:right-0 md:py-3 lg:left-64 lg:mx-auto lg:max-w-4xl lg:rounded-2xl lg:border-2">
      <div className="flex items-center gap-2">
        <button type="button" onClick={onReport} className="flex h-12 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-text bg-white text-text shadow-[3px_4px_0_0_#0E0B1F] transition active:translate-y-0.5 active:shadow-none md:h-14 md:w-12" aria-label="Signaler l'article" title="Signaler l'article"><Flag size={18} /></button>

        <button
          type="button"
          onClick={onProposal}
          className="flex h-12 flex-1 items-center justify-center gap-1.5 rounded-2xl border-2 border-text bg-bleu px-3 text-xs font-black text-white shadow-[3px_4px_0_0_#0E0B1F] transition active:translate-y-0.5 active:shadow-none md:h-14 md:gap-2 md:px-4 md:text-sm"
        >
          <ArrowLeftRight
            size={20}
            strokeWidth={2.5}
          />

          {isDonation ? "Demander le don" : "Proposer un échange"}
        </button>
      </div>
    </div>
  );
}

export default ArticleDetailActions;
