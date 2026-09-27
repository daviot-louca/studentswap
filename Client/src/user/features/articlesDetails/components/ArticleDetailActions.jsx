import {
  ArrowLeftRight,
  MessageCircle,
} from "lucide-react";

function ArticleDetailActions({
  onProposal,
  onMessage,
}) {
  return (
    <div className="sticky bottom-0 z-20 border-t-2 border-text bg-white/95 px-5 py-3 backdrop-blur">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onMessage}
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-text bg-primary text-text shadow-[3px_4px_0_0_#0E0B1F] transition active:translate-y-0.5 active:shadow-none"
          aria-label="Envoyer un message"
        >
          <MessageCircle
            size={24}
            strokeWidth={2.5}
          />
        </button>

        <button
          type="button"
          onClick={onProposal}
          className="flex h-14 flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-text bg-bleu px-4 text-sm font-black text-white shadow-[3px_4px_0_0_#0E0B1F] transition active:translate-y-0.5 active:shadow-none"
        >
          <ArrowLeftRight
            size={20}
            strokeWidth={2.5}
          />

          Proposer un swap
        </button>
      </div>
    </div>
  );
}

export default ArticleDetailActions;