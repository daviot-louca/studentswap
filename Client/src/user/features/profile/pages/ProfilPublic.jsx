import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Bell, BellOff, MapPin } from "lucide-react";

import {
  getPublicProfile,
  getSubscriptionStatus,
  subscribeToUser,
  unsubscribeFromUser,
} from "../api/profile.api";

import ProfileArticleCard from "../components/ProfilArticleCard";
import UserRatings from "../components/UserRatings";
import { getUserBadges } from "../../badges/api/badges.api";
import BadgeRow from "../../badges/components/BadgeRow";
import UserAvatar from "../../../shared/components/UserAvatar";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

function resolvePhotoUrl(value) {
  if (!value) return "";

  if (value.startsWith("http") || value.startsWith("blob:")) {
    return value;
  }

  return `${API_URL}${value.startsWith("/") ? "" : "/"}${value}`;
}

function getInitials(user) {
  return user?.pseudo?.[0]?.toUpperCase() || "U";
}

function ProfilPublic() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [badges, setBadges] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  const getCurrentUserId = () => {
    try {
      const storedUser = JSON.parse(
        localStorage.getItem("swapply_user") || "null",
      );

      return (
        storedUser?.Id_users ??
        storedUser?.id ??
        storedUser?.user?.Id_users ??
        storedUser?.user?.id ??
        null
      );
    } catch (_error) {
      return null;
    }
  };

  useEffect(() => {
    let cancelled = false;

    const loadProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const [data, subscription, badgesData] = await Promise.all([
          getPublicProfile(id),
          getSubscriptionStatus(id),
          getUserBadges(id).catch(() => null),
        ]);

        if (!cancelled) {
          setProfile(data);
          setBadges(badgesData);
          setIsFollowing(Boolean(subscription?.following));
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(
            requestError.response?.data?.message ||
            requestError.response?.data?.error ||
            "Impossible de charger ce profil.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    if (id) {
      loadProfile();
    }

    return () => {
      cancelled = true;
    };
  }, [id]);

  const currentUserId = getCurrentUserId();

  const isOwnProfile =
    currentUserId &&
    id &&
    String(currentUserId) === String(id);

  const handleFollow = async () => {
    if (!id || followLoading || isOwnProfile) return;

    try {
      setFollowLoading(true);

      if (isFollowing) {
        await unsubscribeFromUser(id);
        setIsFollowing(false);
      } else {
        await subscribeToUser(id);
        setIsFollowing(true);
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        requestError.response?.data?.error ||
        "Impossible de modifier l'abonnement.",
      );
    } finally {
      setFollowLoading(false);
    }
  };

  if (loading) {
    return (
      <section className="flex h-full items-center justify-center text-sm text-muted">
        Chargement du profil...
      </section>
    );
  }

  if (error || !profile) {
    return (
      <section className="flex h-full flex-col items-center justify-center px-5 text-center">
        <p className="text-sm text-red-600">
          {error || "Profil introuvable."}
        </p>

        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mt-4 rounded-xl border-2 border-text bg-white px-4 py-2 text-sm font-bold"
        >
          Retour
        </button>
      </section>
    );
  }

  const displayName = profile.pseudo || "Utilisateur";
  const photo = resolvePhotoUrl(profile.photos?.[0]?.photo);

  const articles = Array.isArray(profile.articles)
    ? profile.articles
    : [];

  return (
    <section className="min-h-full overflow-y-auto pb-6 px-1.5 pt-1">
      {/* En-tête */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm"
          aria-label="Retour"
        >
          <ArrowLeft size={19} />
        </button>

        <h1 className="font-display text-xl font-bold">
          Profil du membre
        </h1>
      </div>

      {/* Carte du profil */}
      <div className="mt-5 rounded-3xl border-2 border-text bg-bleu p-5 text-white shadow-[4px_4px_0_rgba(14,11,31,0.8)]">
        <div className="flex items-center gap-4">
          <UserAvatar
            src={photo}
            name={getInitials(profile)}
            alt={displayName}
            className="h-16 w-16 border-4 border-text text-2xl sm:h-24 sm:w-24 sm:text-3xl"
          />

          <div className="min-w-0 flex-1">
            <h2 className="break-words font-display text-xl font-bold sm:text-2xl">
              {displayName}
            </h2>

            {profile.ville?.nom && (
              <p className="mt-2 flex items-center gap-1 text-sm text-white/80">
                <MapPin size={14} />
                {profile.ville.nom}
              </p>
            )}
          </div>
        </div>

        {/* Statistiques et abonnement */}
        <div className="mt-5 flex items-center gap-2">
          <div className="min-w-0 flex-1 rounded-2xl border-2 border-text bg-white px-4 py-3 text-center text-text">
            <p className="font-display text-xl font-bold">
              {profile.stats?.articles ?? articles.length}
            </p>

            <p className="text-xs font-semibold text-muted">
              article(s) publié(s)
            </p>
          </div>

          {/* Absences aux rendez-vous sur 90 jours (anti-lapin) */}
          {profile.stats?.absences > 0 && (
            <div
              className="min-w-0 flex-1 rounded-2xl border-2 border-text bg-white px-4 py-3 text-center text-text"
              title="Rendez-vous manqués au point Swap sur les 90 derniers jours"
            >
              <p className="font-display text-xl font-bold text-red-600">
                {profile.stats.absences}
              </p>

              <p className="text-xs font-semibold text-muted">
                lapin(s) en 90 j
              </p>
            </div>
          )}

          {!isOwnProfile && (
            <button
              type="button"
              onClick={handleFollow}
              disabled={followLoading}
              className="flex h-16 min-w-24 shrink-0 items-center justify-center gap-1 rounded-2xl border-2 border-text bg-rose px-3 text-sm font-bold text-text shadow-[3px_3px_0_rgba(14,11,31,0.8)] disabled:opacity-50"
              aria-label={isFollowing ? "Se désabonner" : "S'abonner"}
              title={isFollowing ? "Se désabonner" : "S'abonner"}
            >
              {isFollowing ? (
                <BellOff size={19} />
              ) : (
                <Bell size={19} />
              )}

              <span>{isFollowing ? "Suivi" : "Suivre"}</span>
            </button>
          )}
        </div>
      </div>

      <BadgeRow data={badges} title="Ses badges" />

      {/* Évaluations */}
      <UserRatings
        ratings={profile.notations}
        onOpen={() => navigate(`/users/${id}/ratings`)}
      />

      {/* Articles publiés */}
      <div className="mt-6">
        <h2 className="font-display text-xl font-bold">
          Ses articles
        </h2>

        {articles.length === 0 ? (
          <div className="mt-4 rounded-2xl border-2 border-text bg-white p-6 text-center text-sm text-muted">
            Cet utilisateur n'a pas encore d'article disponible.
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 min-[390px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
            {articles.map((article) => (
              <ProfileArticleCard
                key={article.Id_articles}
                article={article}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default ProfilPublic;
