import { useCallback, useEffect, useState } from "react";
import { MapPin } from "lucide-react";

import {
  createRendezVous,
  getPropositionRendezVous,
  rendezVousAction,
} from "../api/rendezVous.api";
import { formatDateTime, getParisDateString, parisDateTimeToDate } from "../parisTime";
import { isMeetingConfirmed } from "../meeting";
import { useSocketEvent } from "../../../shared/hooks/useSocketEvent";

const HOUR = 60 * 60 * 1000;

// Mêmes délais que le serveur (rendezVous.service.js)
const CONFIRMATION_OPENS = 24 * HOUR;
const CONFIRMATION_DEADLINE = 2 * HOUR;
const MEETING_OPENS = 0.5 * HOUR;
const ABSENCE_OPENS = 0.25 * HOUR;
const ABSENCE_CLOSES = 48 * HOUR;
const MIN_DELAY = 3 * HOUR;
const MAX_DAYS = 21;

const getErrorMessage = (error, fallback) =>
  error.response?.data?.error ||
  error.response?.data?.message ||
  fallback;

/*
 * Rendez-vous de remise d'une proposition acceptée :
 * le vendeur saisit l'adresse, le jour et l'heure, les deux confirment
 * leur présence la veille, puis chacun confirme que l'autre est
 * venu. La réception de l'article s'ouvre ensuite.
 */
function RendezVousPanel({
  proposition,
  isOwner,
  isProposer,
  onRendezVousChange,
}) {
  const propositionId = proposition?.Id_propositions_troc;

  const [rendezVous, setRendezVous] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");

  // Formulaire du vendeur
  const [adresse, setAdresse] = useState("");
  const [date, setDate] = useState("");
  const [heureDebut, setHeureDebut] = useState("");
  const [heureFin, setHeureFin] = useState("");

  // Heure courante rafraîchie : les boutons apparaissent à l'heure prévue
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30 * 1000);

    return () => clearInterval(timer);
  }, []);

  const load = useCallback(async () => {
    if (!propositionId) {
      return;
    }

    try {
      const currentRendezVous = await getPropositionRendezVous(propositionId);

      setRendezVous(currentRendezVous);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Impossible de charger le rendez-vous."));
    } finally {
      setIsLoading(false);
    }
  }, [propositionId]);

  // Recharge aussi après une confirmation de réception (fin de l'échange)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load, proposition?.reception_demandeur, proposition?.reception_proprietaire]);

  // L'autre personne agit sur le rendez-vous : mise à jour immédiate
  useSocketEvent("proposition:updated", (payload) => {
    if (String(payload?.propositionId) === String(propositionId)) {
      load();
    }
  });

  // Le message de réception affiche ses boutons selon le rendez-vous
  useEffect(() => {
    onRendezVousChange?.(rendezVous);
  }, [rendezVous, onRendezVousChange]);

  const runAction = async (action, confirmMessage) => {
    if (confirmMessage && !window.confirm(confirmMessage)) {
      return;
    }

    try {
      setIsBusy(true);
      setError("");
      await rendezVousAction(rendezVous.Id_rendez_vous, action);
      await load();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Action impossible pour le moment."));
    } finally {
      setIsBusy(false);
    }
  };

  const handleCreate = async (event) => {
    event.preventDefault();

    if (adresse.trim().length < 5 || !date || !heureDebut || !heureFin) {
      setError("Indique l'adresse, le jour et les heures du rendez-vous.");
      return;
    }

    if (heureFin <= heureDebut) {
      setError("L'heure de fin doit suivre l'heure de début.");
      return;
    }

    const delay = parisDateTimeToDate(date, heureDebut).getTime() - Date.now();

    if (delay < MIN_DELAY) {
      setError("Choisis une heure dans plus de 3 heures.");
      return;
    }

    try {
      setIsBusy(true);
      setError("");
      await createRendezVous({
        Id_propositions_troc: propositionId,
        adresse: adresse.trim(),
        date,
        debut: heureDebut,
        fin: heureFin,
      });
      setAdresse("");
      setDate("");
      setHeureDebut("");
      setHeureFin("");
      await load();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Impossible de fixer le rendez-vous."));
    } finally {
      setIsBusy(false);
    }
  };

  if (!propositionId || (!isOwner && !isProposer) || isLoading) {
    return null;
  }

  const isActive = ["planifie", "confirme"].includes(rendezVous?.statut);
  const start = rendezVous ? new Date(rendezVous.debut).getTime() : 0;
  const end = rendezVous ? new Date(rendezVous.fin).getTime() : 0;

  const myConfirmation = isOwner
    ? rendezVous?.confirme_proprietaire_at
    : rendezVous?.confirme_demandeur_at;
  const otherConfirmation = isOwner
    ? rendezVous?.confirme_demandeur_at
    : rendezVous?.confirme_proprietaire_at;

  const canConfirm =
    isActive &&
    !myConfirmation &&
    now >= start - CONFIRMATION_OPENS &&
    now <= start - CONFIRMATION_DEADLINE;
  const canCancel = isActive && now <= start - CONFIRMATION_DEADLINE;
  const myMeeting = isOwner
    ? rendezVous?.rencontre_proprietaire_at
    : rendezVous?.rencontre_demandeur_at;
  const otherMeeting = isOwner
    ? rendezVous?.rencontre_demandeur_at
    : rendezVous?.rencontre_proprietaire_at;

  const canConfirmMeeting =
    rendezVous?.statut === "confirme" &&
    !myMeeting &&
    now >= start - MEETING_OPENS &&
    now <= end + ABSENCE_CLOSES;
  const canReportAbsence =
    rendezVous?.statut === "confirme" &&
    !myMeeting &&
    !rendezVous.remis_at &&
    proposition?.reception_demandeur !== "recue" &&
    now >= start + ABSENCE_OPENS &&
    now <= end + ABSENCE_CLOSES;

  // Pas de rendez-vous actif : le vendeur en propose un
  const canPlan = isOwner && (!rendezVous || ["annule", "absence"].includes(rendezVous.statut));

  return (
    <section className="mt-4 rounded-2xl bg-background p-3">
      <h4 className="flex items-center gap-2 text-sm font-bold text-text">
        <MapPin size={16} />
        Rendez-vous de remise
      </h4>

      {rendezVous && (
        <div className="mt-2 space-y-1 text-xs text-muted">
          <p className="font-bold text-text">
            {formatDateTime(new Date(rendezVous.debut))}
          </p>

          {(rendezVous.adresse || rendezVous.pointSwap?.lieu) && (
            <p className="break-words">
              📍 {rendezVous.adresse || rendezVous.pointSwap.lieu}
            </p>
          )}

          {isActive && (
            <p>
              Ta présence : {myConfirmation ? "confirmée ✅" : "à confirmer"} · L'autre :{" "}
              {otherConfirmation ? "confirmée ✅" : "à confirmer"}
            </p>
          )}

          {isActive && !myConfirmation && now < start - CONFIRMATION_OPENS && (
            <p>
              La confirmation ouvre la veille, à partir du{" "}
              {formatDateTime(new Date(start - CONFIRMATION_OPENS))}. Sans les deux
              confirmations 2 h avant, le rendez-vous est annulé.
            </p>
          )}

          {rendezVous.statut === "annule" && (
            <p className="font-semibold text-red-600">
              {rendezVous.annule_raison === "non_confirme"
                ? "Annulé : les deux présences n'ont pas été confirmées à temps."
                : "Rendez-vous annulé."}
            </p>
          )}

          {rendezVous.statut === "absence" && (
            <p className="font-semibold text-red-600">
              Absence signalée à l'équipe Swapply.
            </p>
          )}

          {rendezVous.statut === "confirme" && (myMeeting || otherMeeting) && (
            <p>
              Rencontre : {myMeeting ? "confirmée ✅" : "à confirmer"} · L'autre :{" "}
              {otherMeeting ? "confirmée ✅" : "à confirmer"}
            </p>
          )}

          {isMeetingConfirmed(rendezVous) && rendezVous.statut === "confirme" && (
            <p className="font-semibold text-emerald-700">
              Rencontre confirmée par les deux. En attente de la confirmation de réception.
            </p>
          )}

          {rendezVous.statut === "termine" && (
            <p className="font-semibold text-emerald-700">
              Échange terminé ✅ Tu peux maintenant laisser une note.
            </p>
          )}
        </div>
      )}

      {!rendezVous && isProposer && (
        <p className="mt-2 text-xs text-muted">
          Le vendeur va t'envoyer l'adresse, le jour et l'heure de la remise.
        </p>
      )}

      {(canConfirm || canCancel || canConfirmMeeting || canReportAbsence) && (
        <div className="mt-3 grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
          {canConfirm && (
            <button
              type="button"
              onClick={() => runAction("confirmer")}
              disabled={isBusy}
              className="min-h-11 rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              Je confirme ma présence
            </button>
          )}

          {canConfirmMeeting && (
            <button
              type="button"
              onClick={() => runAction("rencontre")}
              disabled={isBusy}
              className="min-h-11 rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              L'autre personne est venue
            </button>
          )}

          {canReportAbsence && (
            <button
              type="button"
              onClick={() =>
                runAction(
                  "absence",
                  "Signaler que l'autre personne n'est pas venue ? L'équipe Swapply sera prévenue.",
                )
              }
              disabled={isBusy}
              className="min-h-11 rounded-xl border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 disabled:opacity-50"
            >
              Personne n'est venu
            </button>
          )}

          {canCancel && (
            <button
              type="button"
              onClick={() => runAction("annuler", "Annuler ce rendez-vous ?")}
              disabled={isBusy}
              className="min-h-11 rounded-xl border border-gray-200 px-3 py-2 text-sm font-semibold text-text disabled:opacity-50"
            >
              Annuler le rendez-vous
            </button>
          )}
        </div>
      )}

      {canPlan && (
        <form onSubmit={handleCreate} className="mt-3 space-y-2">
          <p className="text-xs text-muted">
            Choisis un lieu public et fréquenté (gare, campus, café…).
          </p>

          <label htmlFor={`adresse-${propositionId}`} className="block text-xs font-semibold text-text">
            Adresse du rendez-vous
          </label>

          <input
            id={`adresse-${propositionId}`}
            type="text"
            value={adresse}
            onChange={(event) => setAdresse(event.target.value)}
            maxLength={300}
            autoComplete="street-address"
            placeholder="Ex. : Entrée BU, 12 rue de la République, Lyon"
            className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary"
          />

          <label htmlFor={`date-${propositionId}`} className="block text-xs font-semibold text-text">
            Jour
          </label>

          <input
            id={`date-${propositionId}`}
            type="date"
            value={date}
            min={getParisDateString(new Date(now))}
            max={getParisDateString(new Date(now + MAX_DAYS * 24 * HOUR))}
            onChange={(event) => setDate(event.target.value)}
            className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary"
          />

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor={`debut-${propositionId}`} className="block text-xs font-semibold text-text">
                De
              </label>
              <input
                id={`debut-${propositionId}`}
                type="time"
                value={heureDebut}
                onChange={(event) => setHeureDebut(event.target.value)}
                className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary"
              />
            </div>

            <div>
              <label htmlFor={`fin-${propositionId}`} className="block text-xs font-semibold text-text">
                À
              </label>
              <input
                id={`fin-${propositionId}`}
                type="time"
                value={heureFin}
                onChange={(event) => setHeureFin(event.target.value)}
                className="mt-1 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isBusy}
            className="min-h-11 w-full rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {isBusy ? "..." : "Envoyer le rendez-vous"}
          </button>
        </form>
      )}

      {error && (
        <p role="alert" className="mt-2 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-600">
          {error}
        </p>
      )}
    </section>
  );
}

export default RendezVousPanel;
