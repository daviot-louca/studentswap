import { useState } from "react";
import { Star, X } from "lucide-react";

function RatingModal({
  userName,
  isSubmitting = false,
  error = "",
  onClose,
  onSubmit,
}) {
  const [note, setNote] = useState(0);
  const [commentaire, setCommentaire] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!note || isSubmitting) {
      return;
    }

    onSubmit?.({ note, commentaire });
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-text/50 p-3 sm:items-center">
      <div className="max-h-[calc(100dvh-1.5rem)] w-full max-w-md overflow-y-auto rounded-3xl border-2 border-text bg-white p-5 shadow-[5px_5px_0_rgba(14,11,31,0.9)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-muted">Échange terminé</p>
            <h2 className="mt-1 font-display text-xl font-bold text-text">
              Noter {userName || "cet utilisateur"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-background text-text disabled:opacity-50"
            aria-label="Fermer"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5">
          <p className="text-sm font-semibold text-text">Ta note</p>
          <div className="mt-2 flex gap-1" role="radiogroup" aria-label="Note sur 5">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setNote(value)}
                className={`flex h-10 w-10 items-center justify-center rounded-xl transition ${value <= note ? "bg-amber-100 text-amber-400" : "bg-background text-muted"}`}
                aria-label={`${value} étoile${value > 1 ? "s" : ""}`}
                aria-pressed={value === note}
              >
                <Star size={22} fill={value <= note ? "currentColor" : "none"} />
              </button>
            ))}
          </div>

          <label htmlFor="rating-comment" className="mt-5 block text-sm font-semibold text-text">
            Commentaire <span className="font-normal text-muted">(facultatif)</span>
          </label>
          <textarea
            id="rating-comment"
            value={commentaire}
            onChange={(event) => setCommentaire(event.target.value)}
            maxLength={1000}
            rows={4}
            placeholder="Partage ton expérience..."
            className="mt-2 w-full resize-none rounded-2xl border-2 border-text bg-white p-3 text-sm text-text outline-none focus:bg-background"
          />

          {error && <p className="mt-3 text-sm font-semibold text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={!note || isSubmitting}
            className="mt-4 flex min-h-11 w-full items-center justify-center rounded-xl border-2 border-text bg-primary px-4 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Envoi..." : "Publier ma note"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default RatingModal;
