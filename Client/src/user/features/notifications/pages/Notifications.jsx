import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Bell, Check, Trash2 } from "lucide-react";

import client from "../../../../shared/lib/api";

function Notifications() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadNotifications = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await client.get("/notifications");
      setNotifications(response.data?.data ?? response.data?.notifications ?? []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.response?.data?.error || "Impossible de charger les notifications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadNotifications(); }, []);

  const markRead = async (notification) => {
    if (!notification?.lu) {
      await client.patch(`/notifications/${notification.Id_notifications}/read`);
      setNotifications((current) => current.map((item) => item.Id_notifications === notification.Id_notifications ? { ...item, lu: true } : item));
    }
    if (notification.type === "message") navigate("/messages");
    if (notification.type === "proposition") navigate("/matchs");
    if (notification.type === "article" && notification.Id_articles) {
      navigate(`/articles/${notification.Id_articles}`);
    }
  };

  const markAllRead = async () => {
    await client.patch("/notifications/read-all");
    setNotifications((current) => current.map((notification) => ({ ...notification, lu: true })));
  };

  const remove = async (id) => {
    await client.delete(`/notifications/${id}`);
    setNotifications((current) => current.filter((notification) => notification.Id_notifications !== id));
  };

  return (
    <section className="min-h-full overflow-y-auto pb-6">
      <div className="flex items-center justify-between gap-3"><div className="flex items-center gap-3"><button type="button" onClick={() => navigate(-1)} className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-xl shadow-sm" aria-label="Retour"><ArrowLeft size={19} /></button><div><h1 className="font-display text-xl font-bold">Notifications</h1><p className="mt-1 text-xs text-muted">Messages et propositions récentes</p></div></div><button type="button" onClick={markAllRead} className="flex h-10 items-center gap-2 rounded-xl bg-white px-3 text-xs font-bold shadow-sm"><Check size={15} />Tout lire</button></div>
      {error && <div className="mt-5 rounded-xl border-2 border-red-300 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}
      {loading && <div className="mt-6 rounded-2xl bg-white p-6 text-center text-sm text-muted">Chargement des notifications...</div>}
      {!loading && !error && notifications.length === 0 && <div className="mt-6 rounded-3xl border-2 border-text bg-white p-8 text-center shadow-[4px_4px_0_rgba(14,11,31,0.75)]"><Bell className="mx-auto" size={38} /><h2 className="mt-4 font-display text-lg font-bold">Aucune notification</h2><p className="mt-2 text-sm text-muted">Tu es à jour.</p></div>}
      <div className="mt-5 space-y-3">{notifications.map((notification) => <article key={notification.Id_notifications} className={`flex items-start gap-3 rounded-2xl border-2 border-text p-4 shadow-[3px_3px_0_rgba(14,11,31,0.7)] ${notification.lu ? "bg-white" : "bg-primary/20"}`}><button type="button" onClick={() => markRead(notification)} className="flex min-w-0 flex-1 gap-3 text-left"><span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white">{notification.type === "message" ? "💬" : notification.type === "article" ? "📦" : "🤝"}</span><span className="min-w-0"><span className="block text-sm font-bold">{notification.contenu}</span><span className="mt-1 block text-xs text-muted">{notification.created_at ? new Date(notification.created_at).toLocaleString("fr-FR") : ""}</span></span></button><button type="button" onClick={() => remove(notification.Id_notifications)} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-red-50 hover:text-red-500" aria-label="Supprimer la notification" title="Supprimer la notification"><Trash2 size={16} /></button></article>)}</div>
    </section>
  );
}

export default Notifications;
