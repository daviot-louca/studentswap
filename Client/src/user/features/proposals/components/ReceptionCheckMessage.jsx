import { useState } from "react";

import RendezVousPanel from "../../rendezVous/components/RendezVousPanel";
import { isMeetingConfirmed } from "../../rendezVous/meeting";

// Message automatique envoyé après l'acceptation d'une proposition :
// chaque personne qui reçoit un article confirme la réception
// ou signale un problème.
function ReceptionCheckMessage({
  message,
  currentUserId,
  onConfirm,
  isUpdating = false,
}) {
  const [isReporting, setIsReporting] = useState(false);
  const [description, setDescription] = useState("");

  // Rendez-vous chargé par le panneau : la réception attend la rencontre
  const [rendezVous, setRendezVous] = useState(null);
  const meetingConfirmed = isMeetingConfirmed(rendezVous);

  const proposition = message?.proposition;

  if (!proposition) {
    return null;
  }

  const ownerId =
    proposition.article?.Id_users ||
    proposition.article?.user?.Id_users;
  const proposerId =
    proposition.Id_users ||
    proposition.user?.Id_users;

  const isProposer =
    currentUserId && String(currentUserId) === String(proposerId);
  const isOwner =
    currentUserId && String(currentUserId) === String(ownerId);

  // Le demandeur reçoit toujours l'article demandé,
  // le propriétaire seulement lors d'un échange.
  const receivesArticle =
    isProposer || (isOwner && proposition.type === "exchange");

  const myAnswer = isProposer
    ? proposition.reception_demandeur
    : isOwner
      ? proposition.reception_proprietaire
      : null;

  const receivedArticle = isProposer
    ? proposition.article
    : proposition.articlePropose;

  const handleReport = () => {
    onConfirm?.("probleme", description);
  };

  return (
    <article className="w-full max-w-md rounded-3xl bg-white p-4 shadow-sm ring-1 ring-gray-100 sm:p-5">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-xl">
          🤝
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-bold text-text sm:text-base">
            Vérification de l'échange
          </h3>

          <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-5 text-muted">
            {message.contenu}
          </p>
        </div>
      </div>

      <RendezVousPanel
        proposition={proposition}
        isOwner={Boolean(isOwner)}
        isProposer={Boolean(isProposer)}
        onRendezVousChange={setRendezVous}
      />

      {receivesArticle && !myAnswer && !meetingConfirmed && (
        <p className="mt-4 rounded-xl bg-background px-3 py-2 text-center text-xs font-medium text-muted">
          Tu pourras confirmer la réception une fois le lieu validé et la
          rencontre confirmée par vous deux.
        </p>
      )}

      {receivesArticle && !myAnswer && meetingConfirmed && (
        <div className="mt-4 space-y-3">
          {receivedArticle?.titre && (
            <p className="rounded-xl bg-background px-3 py-2 text-xs font-medium text-muted">
              Article à recevoir :{" "}
              <span className="font-bold text-text">
                {receivedArticle.titre}
              </span>
            </p>
          )}

          {isReporting ? (
            <div className="space-y-3">
              <label
                htmlFor={`reception-problem-${message.Id_messages}`}
                className="block text-xs font-semibold text-text"
              >
                Que s'est-il passé ? (facultatif)
              </label>

              <textarea
                id={`reception-problem-${message.Id_messages}`}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                maxLength={1000}
                rows={3}
                placeholder="Ex. : je n'ai pas reçu l'article, il est abîmé…"
                className="w-full resize-none rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary"
              />

              <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setIsReporting(false)}
                  disabled={isUpdating}
                  className="min-h-11 rounded-xl border border-gray-200 px-3 py-2 text-sm font-semibold text-text disabled:opacity-50"
                >
                  Annuler
                </button>

                <button
                  type="button"
                  onClick={handleReport}
                  disabled={isUpdating}
                  className="min-h-11 rounded-xl bg-red-500 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {isUpdating ? "..." : "Envoyer le signalement"}
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
              <button
                type="button"
                onClick={() => setIsReporting(true)}
                disabled={isUpdating}
                className="min-h-11 rounded-xl border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 disabled:opacity-50"
              >
                Signaler un problème
              </button>

              <button
                type="button"
                onClick={() => onConfirm?.("recu")}
                disabled={isUpdating}
                className="min-h-11 rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {isUpdating ? "..." : "J'ai bien reçu l'article"}
              </button>
            </div>
          )}
        </div>
      )}

      {receivesArticle && myAnswer === "recue" && (
        <p className="mt-4 rounded-xl bg-emerald-50 px-3 py-2 text-center text-xs font-bold text-emerald-700">
          Tu as confirmé la réception de l'article.
        </p>
      )}

      {receivesArticle && myAnswer === "probleme" && (
        <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-center text-xs font-bold text-red-600">
          Problème signalé. L'équipe Swapply va examiner la situation.
        </p>
      )}

      {!receivesArticle && (
        <p className="mt-4 rounded-xl bg-background px-3 py-2 text-center text-xs font-medium text-muted">
          {proposition.reception_demandeur === "recue"
            ? "L'autre personne a confirmé la réception."
            : proposition.reception_demandeur === "probleme"
              ? "L'autre personne a signalé un problème."
              : "En attente de la confirmation de réception."}
        </p>
      )}
    </article>
  );
}

export default ReceptionCheckMessage;
