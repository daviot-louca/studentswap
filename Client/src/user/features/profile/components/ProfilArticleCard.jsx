import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";

import { deleteArticle } from "../../articles/api/articles.api";

function ProfilArticleCard({ article, onDeleted, showActions = true }) {
  const navigate = useNavigate();

  const [deleting, setDeleting] = useState(false);

  const getCurrentUserId = () => {
    try {
      const storedUser = localStorage.getItem(
        "swapply_user",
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

  // Proposition acceptée sur cet article
  const isSold = Boolean(article?.est_vendu);

  return (
    <article className={`min-w-0 overflow-hidden rounded-2xl border-2 border-text shadow-[4px_4px_0_rgba(14,11,31,0.8)] ${isSold ? "bg-vert" : "bg-white"}`}>
      <NavLink
        to={`/articles/${article.Id_articles}`}
        className="block"
      >
        <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden border-b-2 border-text bg-primary/30">
          {isSold && (
            <span className="absolute left-2 top-2 z-10 rounded-full border-2 border-text bg-vert px-2.5 py-0.5 text-xs font-black uppercase tracking-wide text-text shadow-[2px_2px_0_rgba(14,11,31,0.8)]">
              Vendu
            </span>
          )}

          {photoUrl ? (
            <img
              src={photoUrl}
              alt={
                article.titre || "Article"
              }
              className={`h-full w-full object-cover object-center ${isSold ? "opacity-70" : ""}`}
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

      {/* Mobile : icônes seules, texte à partir de sm */}
      {isOwner && showActions && (
        <div className="flex gap-2 border-t-2 border-text p-2 sm:p-3">
          {!isSold && (
          <button
            type="button"
            onClick={handleEdit}
            aria-label="Modifier l'article"
            title="Modifier"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-text bg-jaune px-2 py-2 text-xs font-bold text-text shadow-[2px_2px_0_rgba(14,11,31,0.8)] transition active:translate-x-0.5 active:translate-y-0.5 active:shadow-none sm:px-3"
          >
            <Pencil size={16} strokeWidth={2.5} />
            <span className="hidden sm:inline">Modifier</span>
          </button>
          )}

          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            aria-label="Supprimer l'article"
            title="Supprimer"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-text bg-rose px-2 py-2 text-xs font-bold text-text shadow-[2px_2px_0_rgba(14,11,31,0.8)] transition disabled:cursor-not-allowed disabled:opacity-60 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none sm:px-3"
          >
            <Trash2 size={16} strokeWidth={2.5} />
            <span className="hidden sm:inline">
              {deleting
                ? "Suppression..."
                : "Supprimer"}
            </span>
          </button>
        </div>
      )}
    </article>
  );
}

export default ProfilArticleCard;
