import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Trash2 } from "lucide-react";

import { getMyReports } from "../api/profile.api";
import client from "../../../../shared/lib/api";

function MesSignalements() {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadReports = async () => {
      try {
        setLoading(true);
        const data = await getMyReports();
        setReports(Array.isArray(data) ? data : []);
      } catch (requestError) {
        setError(requestError.response?.data?.message || requestError.response?.data?.error || "Impossible de charger vos signalements.");
      } finally {
        setLoading(false);
      }
    };
    loadReports();
  }, []);

  const removeReport = async (report) => {
    if (!window.confirm("Supprimer ce signalement de votre historique ?")) return;
    try {
      await client.delete(`/reports/me/${report.Id_reports}`);
      setReports((current) => current.filter((item) => item.Id_reports !== report.Id_reports));
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.response?.data?.error || "Impossible de supprimer ce signalement.");
    }
  };

  return <section className="min-h-full overflow-y-auto pb-6"><div className="flex items-center gap-3"><button type="button" onClick={() => navigate(-1)} className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm" aria-label="Retour"><ArrowLeft size={19} /></button><div><h1 className="font-display text-xl font-bold">Mes signalements</h1><p className="mt-1 text-xs text-muted">Historique de tes signalements</p></div></div>{error && <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>}{loading && <div className="mt-6 rounded-2xl bg-white p-6 text-center text-sm text-muted">Chargement des signalements...</div>}{!loading && !error && reports.length === 0 && <div className="mt-6 rounded-3xl border-2 border-text bg-white p-8 text-center shadow-[4px_4px_0_rgba(14,11,31,0.75)]"><div className="text-5xl">🚩</div><h2 className="mt-4 font-display text-lg font-bold">Aucun signalement</h2><p className="mt-2 text-sm text-muted">Ton historique est vide.</p></div>}<div className="mt-5 space-y-3">{reports.map((report) => <article key={report.Id_reports} className="rounded-2xl border-2 border-text bg-white p-4 shadow-[3px_3px_0_rgba(14,11,31,0.7)]"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase text-muted">{report.article?.titre || "Article supprimé"}</p><p className="mt-2 text-sm font-semibold">{report.motif}</p><p className="mt-2 text-xs text-muted">{report.created_at ? new Date(report.created_at).toLocaleDateString("fr-FR") : ""}</p></div><button type="button" onClick={() => removeReport(report)} className="flex h-9 w-9 items-center justify-center rounded-lg text-red-500 hover:bg-red-50" aria-label="Supprimer" title="Supprimer"><Trash2 size={17} /></button></div></article>)}</div></section>;
}

export default MesSignalements;
