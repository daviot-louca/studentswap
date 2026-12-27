import { useEffect, useMemo, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  ChevronRight,
  MapPin,
  Plus,
  Settings,
} from "lucide-react";

import {
  getMyArticles,
  getMyProfile,
  getMySubscriptions,
} from "../api/profile.api";
import ProfilArticleCard from "../components/ProfilArticleCard";
import { getFavorites } from "../../favorites/api/favorites.api";
import MyBadges from "../../badges/components/MyBadges";
import UserAvatar from "../../../shared/components/UserAvatar";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

function resolvePhotoUrl(value) {
  const rawValue =
    typeof value === "string"
      ? value
      : value?.photo || value?.url || value?.src || "";

  if (!rawValue) {
    return "";
  }

  if (
    rawValue.startsWith("http://") ||
    rawValue.startsWith("https://") ||
    rawValue.startsWith("blob:")
  ) {
    return rawValue;
  }

  return `${API_URL}${rawValue.startsWith("/") ? "" : "/"}${rawValue}`;
}

function getInitials(user) {
  return user?.pseudo?.[0]?.toUpperCase() || "U";
}

function formatMemberSince(user) {
  const dateValue = user?.createdAt || user?.created_at;

  if (!dateValue) {
    return "Membre Swapply";
  }

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Membre Swapply";
  }

  return `Membre depuis ${new Intl.DateTimeFormat("fr-FR", {
    month: "long",
    year: "numeric",
  }).format(date)}`;
}

function AccueilProfil() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [articles, setArticles] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [articlesLoading, setArticlesLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadProfile = async () => {
      try {
        setLoading(true);
        setArticlesLoading(true);
        setError("");

        const [profileData, articlesData, favoritesData, subscriptionsData] =
          await Promise.all([
            getMyProfile(),
            getMyArticles(),
            getFavorites().catch(() => []),
            getMySubscriptions().catch(() => []),
          ]);

        if (cancelled) {
          return;
        }

        setProfile(profileData);
        setArticles(
          Array.isArray(articlesData)
            ? articlesData
            : articlesData?.rows || articlesData?.articles || [],
        );
        setFavorites(
          (Array.isArray(favoritesData) ? favoritesData : [])
            .map((favorite) => favorite?.article || favorite?.Article || favorite)
            .filter((article) => article?.Id_articles),
        );
        setSubscriptions(
          Array.isArray(subscriptionsData) ? subscriptionsData : [],
        );
      } catch (requestError) {
        if (!cancelled) {
          setError(
            requestError.response?.data?.message ||
              requestError.response?.data?.error ||
              "Impossible de charger votre profil.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
          setArticlesLoading(false);
        }
      }
    };

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, []);

  const photoUrl = resolvePhotoUrl(profile?.photos?.[0]);
  const stats = profile?.stats || {};
  const displayName = profile?.pseudo || "Mon profil";
  const location = profile?.ville?.nom || "Ville non renseignée";
  const ratingsCount = Array.isArray(profile?.notations)
    ? profile.notations.length
    : 0;

  const statItems = useMemo(
    () => [
      {
        value: stats.articles ?? articles.length,
        label: "objets proposés",
        color: "bg-rose",
      },
      {
        value: stats.proposalsReceived ?? 0,
        label: "demandes reçues",
        color: "bg-jaune",
      },
      {
        value: ratingsCount,
        label: "avis reçus",
        color: "bg-vert",
      },
    ],
    [articles.length, ratingsCount, stats.articles, stats.proposalsReceived],
  );

  if (loading) {
    return (
      <section className="flex h-full items-center justify-center text-sm text-muted">
        Chargement du profil...
      </section>
    );
  }

  return (
    <section className="min-h-full overflow-y-auto overflow-x-hidden pb-8 px-1.5 pt-1">
      <div className="mx-auto w-full max-w-5xl">
        <header className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Mon espace
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-text sm:text-3xl">
              Profil
            </h1>
          </div>

          <button
            type="button"
            onClick={() => navigate("/profile/settings")}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-text bg-white text-text shadow-[3px_3px_0_rgba(14,11,31,0.9)] transition hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            aria-label="Ouvrir les réglages du profil"
            title="Réglages du profil"
          >
            <Settings size={20} strokeWidth={2.3} />
          </button>
        </header>

        <section className="relative mt-4 overflow-visible rounded-[2rem] border-2 border-text bg-bleu px-4 pb-8 pt-5 text-white shadow-[5px_5px_0_rgba(14,11,31,0.85)] sm:px-6 sm:pt-6">
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="relative shrink-0">
              <UserAvatar
                src={photoUrl}
                name={getInitials(profile)}
                alt={displayName}
                className="h-20 w-20 border-4 border-text text-3xl shadow-[3px_3px_0_rgba(14,11,31,0.9)] sm:h-24 sm:w-24"
              />
            </div>

            <div className="min-w-0">
              <h2 className="truncate font-display text-xl font-bold sm:text-2xl">
                {displayName}
              </h2>
              <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-white/85">
                <MapPin size={15} strokeWidth={2.4} />
                <span className="truncate">{location}</span>
              </p>
              <p className="mt-1 text-xs text-white/70">
                {formatMemberSince(profile)}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <span className="rounded-full border-2 border-text bg-vert px-2.5 py-1 text-[11px] font-bold text-text">
              Membre actif
            </span>
            {ratingsCount > 0 && (
              <span className="rounded-full border-2 border-text bg-white px-2.5 py-1 text-[11px] font-bold text-text">
                Profil noté
              </span>
            )}
            {articles.length > 0 && (
              <span className="rounded-full border-2 border-text bg-jaune px-2.5 py-1 text-[11px] font-bold text-text">
                {articles.length} objet{articles.length > 1 ? "s" : ""} en ligne
              </span>
            )}
          </div>
        </section>

        <div className="relative z-10 -mt-5 grid grid-cols-3 gap-2 px-2 sm:gap-3 sm:px-5">
          {statItems.map((stat) => (
            <div
              key={stat.label}
              className={`min-w-0 rounded-2xl border-2 border-text ${stat.color} px-2 py-3 text-center text-text shadow-[3px_3px_0_rgba(14,11,31,0.9)] sm:px-3 sm:py-4`}
            >
              <p className="font-display text-lg font-bold sm:text-2xl">
                {stat.value}
              </p>
              <p className="mt-1 text-[10px] font-bold leading-tight sm:text-xs">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {error && (
          <div className="mt-6 rounded-2xl border-2 border-red-400 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
            {error}
          </div>
        )}

        <MyBadges />

        <section className="mt-8">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-text sm:text-2xl">
                Mes objets
              </h2>
              <p className="mt-1 text-sm text-muted">
                Ce que tu proposes à la communauté
              </p>
            </div>

            <NavLink
              to="/create"
              className="flex shrink-0 items-center gap-1 rounded-xl border-2 border-text bg-jaune px-3 py-2 text-xs font-bold text-text shadow-[2px_2px_0_rgba(14,11,31,0.8)] transition active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            >
              <Plus size={15} strokeWidth={2.6} />
              Ajouter
            </NavLink>
          </div>

          {articlesLoading ? (
            <div className="mt-5 rounded-2xl border-2 border-text bg-white p-6 text-center text-sm text-muted">
              Chargement des objets...
            </div>
          ) : articles.length === 0 ? (
            <div className="mt-5 rounded-2xl border-2 border-dashed border-text bg-white p-7 text-center">
              <p className="font-display text-base font-bold text-text">
                Aucun objet publié
              </p>
              <p className="mt-2 text-sm text-muted">
                Ajoute un article pour commencer à échanger.
              </p>
            </div>
          ) : (
            <>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
                {articles.slice(0, 4).map((article) => (
                  <ProfilArticleCard
                    key={article.Id_articles}
                    article={article}
                    onDeleted={(deletedId) =>
                      setArticles((current) =>
                        current.filter(
                          (item) => item.Id_articles !== deletedId,
                        ),
                      )
                    }
                  />
                ))}
              </div>

              {articles.length > 4 && (
                <NavLink
                  to="/profile/articles"
                  className="mt-5 flex items-center justify-center gap-1 text-sm font-bold text-primary"
                >
                  Voir tous mes objets
                  <ChevronRight size={17} />
                </NavLink>
              )}
            </>
          )}
        </section>

        <section className="mt-8">
          <div>
            <h2 className="font-display text-xl font-bold text-text sm:text-2xl">
              Mes favoris
            </h2>
            <p className="mt-1 text-sm text-muted">
              Les objets que tu as enregistrés
            </p>
          </div>

          {articlesLoading ? (
            <div className="mt-5 rounded-2xl border-2 border-text bg-white p-6 text-center text-sm text-muted">
              Chargement des favoris...
            </div>
          ) : favorites.length === 0 ? (
            <div className="mt-5 rounded-2xl border-2 border-dashed border-text bg-white p-7 text-center">
              <p className="font-display text-base font-bold text-text">
                Aucun favori
              </p>
              <p className="mt-2 text-sm text-muted">
                Les objets que tu apprécies apparaîtront ici.
              </p>
            </div>
          ) : (
            <>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
                {favorites.slice(0, 4).map((article) => (
                  <ProfilArticleCard
                    key={article.Id_articles}
                    article={article}
                    showActions={false}
                  />
                ))}
              </div>

              {favorites.length > 4 && (
                <NavLink
                  to="/profile/favorites"
                  className="mt-5 flex items-center justify-center gap-1 text-sm font-bold text-primary"
                >
                  Voir tous mes favoris
                  <ChevronRight size={17} />
                </NavLink>
              )}
            </>
          )}
        </section>

        <section className="mt-8">
          <div>
            <h2 className="font-display text-xl font-bold text-text sm:text-2xl">
              Mes abonnements
            </h2>
            <p className="mt-1 text-sm text-muted">
              Les membres que tu suis
            </p>
          </div>

          {articlesLoading ? (
            <div className="mt-5 rounded-2xl border-2 border-text bg-white p-6 text-center text-sm text-muted">
              Chargement des abonnements...
            </div>
          ) : subscriptions.length === 0 ? (
            <div className="mt-5 rounded-2xl border-2 border-dashed border-text bg-white p-7 text-center">
              <p className="font-display text-base font-bold text-text">
                Aucun abonnement
              </p>
              <p className="mt-2 text-sm text-muted">
                Suis des membres depuis leur profil pour les retrouver ici.
              </p>
            </div>
          ) : (
            <ul className="mt-5 overflow-hidden rounded-2xl border-2 border-text bg-white shadow-[4px_4px_0_rgba(14,11,31,0.8)]">
              {subscriptions.map((member, index) => (
                <li
                  key={member.Id_users}
                  className={index > 0 ? "border-t-2 border-text" : ""}
                >
                  <NavLink
                    to={`/users/${member.Id_users}`}
                    className="flex items-center gap-3 p-3 transition hover:bg-background"
                  >
                    <UserAvatar
                      src={resolvePhotoUrl(member.photos?.[0])}
                      name={member.pseudo}
                      className="h-11 w-11 border-2 border-text text-lg"
                    />

                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold text-text">
                        {member.pseudo}
                      </span>
                      <span className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                        <MapPin size={12} strokeWidth={2.4} />
                        <span className="truncate">
                          {member.ville?.nom || "Ville non renseignée"}
                        </span>
                      </span>
                    </span>

                    <ChevronRight size={18} className="shrink-0 text-muted" />
                  </NavLink>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </section>
  );
}

export default AccueilProfil;
