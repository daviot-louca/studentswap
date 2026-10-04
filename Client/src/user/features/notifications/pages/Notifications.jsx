/* eslint-disable react-hooks/set-state-in-effect */
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Bell,
  Check,
  Trash2,
  MessageCircle,
  Heart,
  Handshake,
  Star,
  UserPlus,
  Package,
} from "lucide-react";

import client from "../../../shared/lib/api";

function Notifications() {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [actionLoading, setActionLoading] = useState(false);

  const loadNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await client.get("/notifications");

      const data =
        response.data?.data ??
        response.data?.notifications ??
        [];

      const count =
        Number(response.data?.unreadCount) ||
        data.filter((notification) => !notification.lu)
          .length;

      setNotifications(
        Array.isArray(data) ? data : [],
      );

      setUnreadCount(count);
    } catch (requestError) {
      console.error(
        "Erreur récupération notifications :",
        requestError,
      );

      setError(
        requestError.response?.data?.message ||
          requestError.response?.data?.error ||
          "Impossible de charger les notifications.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const getNotificationIcon = (type) => {
    switch (type) {
      case "message":
        return <MessageCircle size={18} />;

      case "proposition":
      case "proposition_troc":
      case "troc":
      case "troc_accepte":
      case "troc_refuse":
        return <Handshake size={18} />;

      case "notation":
      case "rating":
      case "review":
        return <Star size={18} />;

      case "abonnement":
      case "subscription":
      case "follow":
        return <UserPlus size={18} />;

      case "article":
        return <Package size={18} />;

      case "match":
      case "favori":
        return <Heart size={18} />;

      default:
        return <Bell size={18} />;
    }
  };

  const getNotificationTypeLabel = (type) => {
    switch (type) {
      case "message":
        return "Message";

      case "proposition":
      case "proposition_troc":
      case "troc":
      case "troc_accepte":
      case "troc_refuse":
        return "Troc";

      case "notation":
      case "rating":
      case "review":
        return "Notation";

      case "abonnement":
      case "subscription":
      case "follow":
        return "Abonnement";

      case "article":
        return "Annonce";

      case "match":
      case "favori":
        return "Match";

      default:
        return "Notification";
    }
  };

  const formatDate = (date) => {
    if (!date) {
      return "";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "";
    }

    return parsedDate.toLocaleString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleNotificationNavigation = (
    notification,
  ) => {
    const type = notification?.type;

    if (type === "message") {
      navigate("/messages");
      return;
    }

    if (
      type === "proposition" ||
      type === "proposition_troc" ||
      type === "troc" ||
      type === "troc_accepte" ||
      type === "troc_refuse"
    ) {
      navigate("/matchs");
      return;
    }

    if (
      type === "article" &&
      notification?.Id_articles
    ) {
      navigate(
        `/articles/${notification.Id_articles}`,
      );
      return;
    }

    if (
      type === "notation" ||
      type === "rating" ||
      type === "review"
    ) {
      navigate("/profile");
      return;
    }

    if (
      type === "abonnement" ||
      type === "subscription" ||
      type === "follow"
    ) {
      navigate("/profile");
    }
  };

  const markRead = async (notification) => {
    if (!notification?.Id_notifications) {
      return;
    }

    try {
      setActionLoading(true);

      if (!notification.lu) {
        await client.patch(
          `/notifications/${notification.Id_notifications}/read`,
        );

        setNotifications((current) =>
          current.map((item) =>
            item.Id_notifications ===
            notification.Id_notifications
              ? {
                  ...item,
                  lu: true,
                }
              : item,
          ),
        );

        setUnreadCount((current) =>
          Math.max(current - 1, 0),
        );
      }

      handleNotificationNavigation(
        notification,
      );
    } catch (requestError) {
      console.error(
        "Erreur lecture notification :",
        requestError,
      );

      setError(
        requestError.response?.data?.message ||
          "Impossible de marquer la notification comme lue.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const markAllRead = async () => {
    if (unreadCount <= 0) {
      return;
    }

    try {
      setActionLoading(true);
      setError("");

      await client.patch(
        "/notifications/read-all",
      );

      setNotifications((current) =>
        current.map((notification) => ({
          ...notification,
          lu: true,
        })),
      );

      setUnreadCount(0);
    } catch (requestError) {
      console.error(
        "Erreur lecture de toutes les notifications :",
        requestError,
      );

      setError(
        requestError.response?.data?.message ||
          "Impossible de marquer toutes les notifications comme lues.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const remove = async (id) => {
    if (!id) {
      return;
    }

    try {
      setActionLoading(true);
      setError("");

      const notificationToDelete =
        notifications.find(
          (notification) =>
            notification.Id_notifications ===
            id,
        );

      await client.delete(
        `/notifications/${id}`,
      );

      setNotifications((current) =>
        current.filter(
          (notification) =>
            notification.Id_notifications !== id,
        ),
      );

      if (!notificationToDelete?.lu) {
        setUnreadCount((current) =>
          Math.max(current - 1, 0),
        );
      }
    } catch (requestError) {
      console.error(
        "Erreur suppression notification :",
        requestError,
      );

      setError(
        requestError.response?.data?.message ||
          "Impossible de supprimer la notification.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <section className="min-h-full overflow-y-auto pb-6">

      {/* HEADER */}
      <div className="flex items-center justify-between gap-3">

        <div className="flex min-w-0 items-center gap-3">

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-text shadow-sm transition hover:bg-background active:scale-95"
            aria-label="Retour"
          >
            <ArrowLeft size={19} />
          </button>

          <div className="min-w-0">

            <div className="flex items-center gap-2">

              <h1 className="font-display text-xl font-bold">
                Notifications
              </h1>

              {unreadCount > 0 && (
                <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-rose px-1.5 text-[11px] font-bold text-text">
                  {unreadCount > 99
                    ? "99+"
                    : unreadCount}
                </span>
              )}

            </div>

            <p className="mt-1 text-xs text-muted">
              Tes dernières activités sur StudentSwap
            </p>

          </div>
        </div>

        <button
          type="button"
          onClick={markAllRead}
          disabled={
            unreadCount === 0 ||
            actionLoading
          }
          className="flex h-10 shrink-0 items-center gap-2 rounded-xl bg-white px-3 text-xs font-bold shadow-sm transition hover:bg-background disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Check size={15} />

          <span className="hidden sm:inline">
            Tout lire
          </span>
        </button>

      </div>

      {/* ERREUR */}
      {error && (
        <div className="mt-5 rounded-xl border-2 border-red-300 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* CHARGEMENT */}
      {loading && (
        <div className="mt-6 rounded-2xl bg-white p-6 text-center text-sm text-muted shadow-sm">
          Chargement des notifications...
        </div>
      )}

      {/* AUCUNE NOTIFICATION */}
      {!loading &&
        !error &&
        notifications.length === 0 && (
          <div className="mt-6 rounded-3xl border-2 border-text bg-white p-8 text-center shadow-[4px_4px_0_rgba(14,11,31,0.75)]">

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-background">
              <Bell size={30} />
            </div>

            <h2 className="mt-4 font-display text-lg font-bold">
              Aucune notification
            </h2>

            <p className="mt-2 text-sm text-muted">
              Tu es à jour.
            </p>

          </div>
        )}

      {/* LISTE */}
      {!loading &&
        notifications.length > 0 && (
          <div className="mt-5 space-y-3">

            {notifications.map(
              (notification) => {
                const isUnread =
                  !notification.lu;

                return (
                  <article
                    key={
                      notification.Id_notifications
                    }
                    className={`flex items-start gap-3 rounded-2xl border-2 border-text p-4 shadow-[3px_3px_0_rgba(14,11,31,0.7)] transition ${
                      isUnread
                        ? "bg-primary/20"
                        : "bg-white"
                    }`}
                  >

                    {/* CONTENU */}
                    <button
                      type="button"
                      onClick={() =>
                        markRead(
                          notification,
                        )
                      }
                      disabled={actionLoading}
                      className="flex min-w-0 flex-1 gap-3 text-left disabled:cursor-wait"
                    >

                      <span
                        className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                          isUnread
                            ? "bg-white"
                            : "bg-background"
                        }`}
                      >
                        {getNotificationIcon(
                          notification.type,
                        )}
                      </span>

                      <span className="min-w-0">

                        <span className="flex items-center gap-2">

                          <span className="text-[10px] font-bold uppercase tracking-wide text-muted">
                            {getNotificationTypeLabel(
                              notification.type,
                            )}
                          </span>

                          {isUnread && (
                            <span className="h-2 w-2 rounded-full bg-rose" />
                          )}

                        </span>

                        <span className="mt-1 block text-sm font-bold text-text">
                          {notification.contenu}
                        </span>

                        <span className="mt-1 block text-xs text-muted">
                          {formatDate(
                            notification.created_at,
                          )}
                        </span>

                      </span>
                    </button>

                    {/* SUPPRIMER */}
                    <button
                      type="button"
                      onClick={() =>
                        remove(
                          notification.Id_notifications,
                        )
                      }
                      disabled={actionLoading}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted transition hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-40"
                      aria-label="Supprimer la notification"
                      title="Supprimer la notification"
                    >
                      <Trash2 size={16} />
                    </button>

                  </article>
                );
              },
            )}

          </div>
        )}

    </section>
  );
}

export default Notifications;