import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

import { deleteArticle } from "../../articles/api/articles.api";

function ProfilArticleCard({ article, onDeleted, showActions = true }) {
  const navigate = useNavigate();

  const [deleting, setDeleting] = useState(false);

  const getCurrentUserId = () => {
    try {
      const storedUser = localStorage.getItem(
        "studentswap_user",
      );

      if (!storedUser) {
        return null;
      }

      const user = JSON.parse(storedUser);

      return (
        user?.Id_users ??
        user?.id ??
        user?.user?.Id_users ??
        user?.user?.id ??
        null
      );
    } catch (error) {
      console.error(
        "Erreur lecture utilisateur connecté :",
        error,
      );

      return null;
    }
  };

  const currentUserId = getCurrentUserId();

  const articleOwnerId =
    article?.Id_users ??
    article?.user?.Id_users ??
    article?.user?.id ??
    null;

  const isOwner =
    currentUserId !== null &&
    articleOwnerId !== null &&
    String(currentUserId) ===
      String(articleOwnerId);

  const photo =
    article?.photos?.[0]?.photo_url ||
    article?.photos?.[0]?.url ||
    article?.photo_url ||
    article?.image_url ||
    null;

  const photoUrl = photo
    ? photo.startsWith("http")
      ? photo
      : `${
          import.meta.env.VITE_API_URL ||
          "http://localhost:3000"
        }${photo}`
    : null;

  const typeAnnonce =
    article?.typeAnnonce?.nom ||
    article?.TypeAnnonce?.nom ||
    "";

  const etatArticle =
    article?.etatArticle?.nom ||
    article?.etatArticle?.libelle ||
    article?.etat?.nom ||
    article?.etat?.libelle ||
    "";

  const handleDelete = async (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (deleting) {
      return;
    }

    const confirmed = window.confirm(
      `Voulez-vous vraiment supprimer « ${
        article?.titre || "cet article"
      } » ?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeleting(true);

      await deleteArticle(
        article.Id_articles,
      );

      onDeleted?.(article.Id_articles);
    } catch (error) {
      console.error(
        "Erreur suppression article :",
        error,
      );

      window.alert(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Impossible de supprimer cet article.",
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleEdit = (event) => {
    event.preventDefault();
    event.stopPropagation();

    navigate(
      `/articles/${article.Id_articles}/edit`,
    );
  };

  return (
    <article className="min-w-0 overflow-hidden rounded-2xl border-2 border-text bg-white shadow-[4px_4px_0_rgba(14,11,31,0.8)]">
      <NavLink
        to={`/articles/${article.Id_articles}`}
        className="block"
      >
        <div className="flex aspect-[4/3] min-h-24 items-center justify-center overflow-hidden bg-primary/30 sm:max-h-40">
          {photoUrl ? (
            <img
              src={photoUrl}
              alt={
                article.titre || "Article"
              }
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-4xl">
              📦
            </span>
          )}
        </div>

        <div className="p-3">
          <h3 className="line-clamp-2 font-display text-sm font-bold leading-tight text-text">
            {article.titre ||
              article.nom ||
              "Article sans titre"}
          </h3>

          {etatArticle && (
            <p className="mt-1 text-xs text-muted">
              {etatArticle}
            </p>
          )}

          {typeAnnonce && (
            <p className="mt-1 text-xs font-semibold text-text">
              {typeAnnonce}
            </p>
          )}
        </div>
      </NavLink>

      {isOwner && showActions && (
        <div className="flex gap-2 border-t-2 border-text p-3">
          <button
            type="button"
            onClick={handleEdit}
            className="flex-1 rounded-xl border-2 border-text bg-jaune px-3 py-2 text-xs font-bold text-text shadow-[2px_2px_0_rgba(14,11,31,0.8)] transition active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
          >
            Modifier
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="flex-1 rounded-xl border-2 border-text bg-rose px-3 py-2 text-xs font-bold text-text shadow-[2px_2px_0_rgba(14,11,31,0.8)] transition disabled:cursor-not-allowed disabled:opacity-60 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
          >
            {deleting
              ? "Suppression..."
              : "Supprimer"}
          </button>
        </div>
      )}
    </article>
  );
}

export default ProfilArticleCard;
