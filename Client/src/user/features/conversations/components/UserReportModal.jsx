import { useState } from "react";
import { X } from "lucide-react";

const reasons = [
  "Comportement inapproprié",
  "Harcèlement",
  "Arnaque ou fraude",
  "Spam",
  "Autre",
];

function UserReportModal({
  userName,
  isSubmitting,
  error,
  success,
  onClose,
  onSubmit,
}) {
  const [motif, setMotif] = useState(reasons[0]);
  const [description, setDescription] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit({ motif, description });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 sm:items-center">
      <div className="max-h-[calc(100dvh-1.5rem)] w-full max-w-md overflow-y-auto rounded-3xl border-2 border-text bg-white p-5 shadow-[5px_5px_0_rgba(14,11,31,0.9)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold">Signaler cet utilisateur</h2>
            <p className="mt-1 text-sm text-muted">Ton signalement restera confidentiel.</p>
          </div>
          <button type="button" onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-xl bg-background" aria-label="Fermer"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <p className="rounded-xl bg-background px-3 py-2 text-sm text-muted">Utilisateur concerné : <strong className="text-text">{userName}</strong></p>
          <div>
            <label htmlFor="user-report-reason" className="text-sm font-bold">Raison</label>
            <select id="user-report-reason" value={motif} onChange={(event) => setMotif(event.target.value)} className="mt-2 w-full rounded-xl border-2 border-text bg-white px-3 py-3 text-sm outline-none focus:bg-background">
              {reasons.map((reason) => <option key={reason} value={reason}>{reason}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="user-report-description" className="text-sm font-bold">Description complémentaire</label>
            <textarea id="user-report-description" value={description} onChange={(event) => setDescription(event.target.value)} maxLength={2000} rows={4} className="mt-2 w-full resize-none rounded-xl border-2 border-text bg-white p-3 text-sm outline-none focus:bg-background" placeholder="Ajoute des détails si nécessaire..." />
          </div>
          {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
          {success && <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{success}</p>}
          <button type="submit" disabled={isSubmitting || Boolean(success)} className="w-full rounded-xl border-2 border-text bg-rose px-4 py-3 text-sm font-bold shadow-[3px_3px_0_rgba(14,11,31,0.8)] disabled:cursor-not-allowed disabled:opacity-60">{isSubmitting ? "Envoi..." : success ? "Signalement envoyé" : "Envoyer le signalement"}</button>
        </form>
      </div>
    </div>
  );
}

export default UserReportModal;
