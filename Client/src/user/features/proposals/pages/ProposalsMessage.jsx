import { useEffect, useMemo, useState } from "react";

import {
  createNotation,
  getNotationForProposition,
} from "../../profile/api/profile.api";
import RatingModal from "../../profile/components/RatingModal";

function getPhotoUrl(article) {
  const photos = Array.isArray(article?.photos)
    ? article.photos
    : [];

  const firstPhoto = photos[0];

  if (typeof firstPhoto === "string") {
    return firstPhoto;
  }

  const value = (
    firstPhoto?.url ||
    firstPhoto?.URL ||
    firstPhoto?.path ||
    firstPhoto?.chemin ||
    firstPhoto?.src ||
    firstPhoto?.photo ||
    article?.image ||
    null
  );

  if (!value || value.startsWith("http")) return value;
  return `${import.meta.env.VITE_API_URL || "http://localhost:3000"}${value.startsWith("/") ? "" : "/"}${value}`;
}

function ArticlePreview({ label, article }) {
  const photo = getPhotoUrl(article);

  return (
    <div className="rounded-2xl bg-background p-3">
      <p className="mb-2 text-xs font-semibold text-muted">
        {label}
      </p>

      <div className="flex items-center gap-3">
        {photo ? (
          <img
            src={photo}
            alt={article?.titre || "Article"}
            className="h-16 w-16 shrink-0 rounded-xl object-cover"
          />
        ) : (
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-white text-2xl">
            📦
          </div>
        )}

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-text">
            {article?.titre || "Article sans titre"}
          </p>

          {article?.description && (
            <p className="mt-1 line-clamp-2 text-xs leading-4 text-muted">
              {article.description}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function ProposalsMessage({
  message,
  currentUserId,
  onAccept,
  onRefuse,
  isUpdating = false,
  otherUser = null,
}) {
  const proposition = message?.proposition;
  const propositionId = proposition?.Id_propositions_troc;

  const type =
    proposition?.type === "don"
      ? "don"
      : "exchange";

  const status =
    proposition?.statut || "en_attente";

  const isOwner = useMemo(() => {
    const ownerId =
      proposition?.article?.Id_users ||
      proposition?.article?.user?.Id_users;

    return Boolean(
      ownerId &&
        currentUserId &&
        String(ownerId) === String(currentUserId),
    );
  }, [proposition, currentUserId]);

  const isPending = status === "en_attente";
  const isAccepted = status === "acceptee";
  const isRefused = status === "refusee";
  const isCancelled = status === "annulee";
  const [isRatingOpen, setIsRatingOpen] = useState(false);
  const [hasRated, setHasRated] = useState(false);
  const [ratingState, setRatingState] = useState({
    isSubmitting: false,
    error: "",
  });

  const ownerId =
    proposition?.article?.Id_users ||
    proposition?.article?.user?.Id_users;
  const proposerId =
    proposition?.Id_users ||
    proposition?.user?.Id_users;
  const targetUserId =
    currentUserId && String(currentUserId) === String(ownerId)
      ? proposerId
      : ownerId;
  const targetUserName =
    currentUserId && String(currentUserId) === String(ownerId)
      ? proposition?.user?.pseudo || "cet utilisateur"
      : otherUser?.pseudo || "cet utilisateur";

  useEffect(() => {
    let cancelled = false;

    if (!isAccepted || !propositionId) {
      setHasRated(false);
      return () => {
        cancelled = true;
      };
    }

    getNotationForProposition(propositionId)
      .then((notation) => {
        if (!cancelled) {
          setHasRated(Boolean(notation));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setHasRated(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isAccepted, propositionId]);

  const handleRatingSubmit = async ({ note, commentaire }) => {
    if (!targetUserId || !propositionId || ratingState.isSubmitting) {
      return;
    }

    try {
      setRatingState({ isSubmitting: true, error: "" });
      await createNotation({
        userId: targetUserId,
        note,
        commentaire,
        propositionId,
      });
      setHasRated(true);
      setIsRatingOpen(false);
      setRatingState({ isSubmitting: false, error: "" });
    } catch (requestError) {
      setRatingState({
        isSubmitting: false,
        error:
          requestError.response?.data?.message ||
          requestError.response?.data?.error ||
          "Impossible d'envoyer cette note.",
      });
    }
  };

  if (!proposition) {
    return null;
  }

  // Le propriétaire lit la proposition du point de vue de l'autre
  const otherName =
    proposition?.user?.pseudo || otherUser?.pseudo || "L'autre personne";

  const statusLabel = isAccepted
    ? "Demande acceptée"
    : isRefused
      ? "Demande refusée"
      : isCancelled
        ? "Demande annulée"
        : "En attente de réponse";

  const statusClass = isAccepted
    ? "bg-emerald-50 text-emerald-700"
    : isRefused || isCancelled
      ? "bg-red-50 text-red-600"
      : "bg-amber-50 text-amber-700";

  return (
    <article className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-gray-100">
      <div className="p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-xl">
            {type === "don" ? "🎁" : "🔄"}
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-bold text-text sm:text-base">
              {type === "don"
                ? "Demande de don"
                : "Proposition d'échange"}
            </h3>

            <span
              className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusClass}`}
            >
              {statusLabel}
            </span>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <ArticlePreview
            label={
              isOwner
                ? `${otherName} demande ton article`
                : type === "don"
                  ? "Article demandé"
                  : "Tu demandes"
            }
            article={proposition.article}
          />

          {type === "exchange" &&
            proposition.articlePropose && (
              <ArticlePreview
                label={isOwner ? `${otherName} te propose` : "Tu proposes"}
                article={proposition.articlePropose}
              />
            )}
        </div>

        {proposition.message && (
          <div className="mt-4 rounded-2xl border border-gray-100 bg-white p-3">
            <p className="text-sm leading-5 text-text">
              {proposition.message}
            </p>
          </div>
        )}

        {isPending && isOwner && (
          <div className="mt-4 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
            <button
              type="button"
              onClick={onRefuse}
              disabled={isUpdating}
              className="min-h-11 rounded-xl border border-gray-200 px-3 py-2 text-sm font-semibold text-text transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Refuser
            </button>

            <button
              type="button"
              onClick={onAccept}
              disabled={isUpdating}
              className="min-h-11 rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-white transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isUpdating ? "..." : "Accepter"}
            </button>
          </div>
        )}

        {isPending && !isOwner && (
          <p className="mt-4 rounded-xl bg-background px-3 py-2 text-center text-xs font-medium text-muted">
            En attente de la réponse du propriétaire.
          </p>
        )}

        {isAccepted && targetUserId && (
          <div className="mt-4">
            {hasRated ? (
              <p className="rounded-xl bg-emerald-50 px-3 py-2 text-center text-xs font-bold text-emerald-700">
                Merci, ton avis a été envoyé.
              </p>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setRatingState({ isSubmitting: false, error: "" });
                  setIsRatingOpen(true);
                }}
                className="w-full rounded-xl border-2 border-text bg-amber-100 px-3 py-2 text-sm font-bold text-text transition hover:bg-amber-200"
              >
                Noter cette personne
              </button>
            )}
          </div>
        )}
      </div>

      {isRatingOpen && (
        <RatingModal
          userName={targetUserName}
          isSubmitting={ratingState.isSubmitting}
          error={ratingState.error}
          onClose={() => {
            if (!ratingState.isSubmitting) setIsRatingOpen(false);
          }}
          onSubmit={handleRatingSubmit}
        />
      )}
    </article>
  );
}

export default ProposalsMessage;
