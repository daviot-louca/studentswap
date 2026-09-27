import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import client from "../../../../shared/lib/api";

function SignalerArticle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [motif, setMotif] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!motif.trim() || loading) return;

    try {
      setLoading(true);
      setError("");
      await client.post("/reports", { Id_articles: id, motif: motif.trim() });
      setSuccess("Ton signalement a été envoyé.");
      setTimeout(() => navigate(`/articles/${id}`), 700);
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.response?.data?.error || "Impossible d'envoyer le signalement.");
    } finally {
      setLoading(false);
    }
  };

  return <section className="h-full overflow-y-auto pb-6"><div className="flex items-center gap-3"><button type="button" onClick={() => navigate(-1)} className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm" aria-label="Retour"><ArrowLeft size={19} /></button><div><h1 className="font-display text-xl font-bold">Signaler l'article</h1><p className="mt-1 text-xs text-muted">Aide-nous à garder StudentSwap agréable.</p></div></div><form onSubmit={handleSubmit} className="mt-6 rounded-2xl border-2 border-text bg-white p-5 shadow-[4px_4px_0_rgba(14,11,31,0.75)]"><label htmlFor="motif" className="text-sm font-bold">Pourquoi signales-tu cette annonce ?</label><textarea id="motif" value={motif} onChange={(event) => setMotif(event.target.value)} maxLength={1000} rows={6} required className="mt-3 w-full resize-none rounded-xl border-2 border-text bg-background p-3 text-sm outline-none focus:bg-white" placeholder="Décris le problème rencontré..." />{error && <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}{success && <p className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{success}</p>}<button type="submit" disabled={loading} className="mt-4 w-full rounded-xl border-2 border-text bg-rose px-4 py-3 text-sm font-bold shadow-[3px_3px_0_rgba(14,11,31,0.8)] disabled:opacity-60">{loading ? "Envoi..." : "Envoyer le signalement"}</button></form></section>;
}

export default SignalerArticle;
