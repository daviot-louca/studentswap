import { useEffect, useState } from "react";
import {
  useNavigate,
  useParams,
} from "react-router-dom";

import client from "../../../shared/lib/api";
import { useAuth } from "../../../../app/providers/useAuth";

import {
  getFavorite,
  addFavorite,
  removeFavorite,
} from "../../favorites/api/favorites.api";

import {
  getUserNotations,
} from "../../profile/api/profile.api";

import ArticleDetailHeader from "../components/ArticleDetailHeader";
import ArticleDetailGallery from "../components/ArticleDetailGallery";
import ArticleDetailInfo from "../components/ArticleDetailInfo";
import ArticleDetailActions from "../components/ArticleDetailActions";
import ArticleDetailLoading from "../components/ArticleDetailLoading";
import ArticleDetailError from "../components/ArticleDetailError";

import { useLoginPrompt } from "../../../../app/providers/useLoginPrompt";
import {
  getArticlePhotos,
  getArticleTitle,
  getArticleDescription,
  getArticleCategory,
  getArticleSubCategory,
  getArticleState,
  getArticleCity,
  getArticleOwner,
  getArticleExchangeItems,
} from "../utils/articleDetail.utils";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:3000";

function normalizePhotoUrl(photo) {
  if (!photo) {
    return null;
  }

  const rawUrl =
    typeof photo === "string"
      ? photo
      : photo?.url ||
      photo?.URL ||
      photo?.photo ||
      photo?.path ||
      photo?.src ||
      photo?.photo_url ||
      null;

  if (!rawUrl) {
    return null;
  }

  if (
    rawUrl.startsWith("http://") ||
    rawUrl.startsWith("https://") ||
    rawUrl.startsWith("blob:")
  ) {
    return rawUrl;
  }

  return `${API_URL}${rawUrl.startsWith("/") ? "" : "/"
    }${rawUrl}`;
}

function getUploadedArticlePhotos(article) {
  const possiblePhotos =
    article?.photos ||
    article?.Photos ||
    article?.articlePhotos ||
    article?.ArticlePhotos ||
    article?.articlePhoto ||
    article?.ArticlePhoto ||
    [];

  if (!Array.isArray(possiblePhotos)) {
    return [];
  }

  return possiblePhotos
    .map(normalizePhotoUrl)
    .filter(Boolean);
}

function getArticleOwnerUser(article) {
  return (
    article?.user ||
    article?.User ||
    article?.utilisateur ||
    article?.Utilisateur ||
    article?.vendeur ||
    article?.seller ||
    null
  );
}

/*
 * Récupère l'ID du propriétaire de manière centralisée.
 *
 * L'API peut éventuellement renvoyer l'utilisateur
 * imbriqué ou directement Id_users sur l'article.
 */
function getStoredUserId() {
  try {
    const storedUser = JSON.parse(
      localStorage.getItem("swapply_user") || "null",
    );

    return (
      storedUser?.Id_users ??
      storedUser?.id ??
      null
    );
  } catch {
    return null;
  }
}

function getArticleOwnerId(article) {
  const ownerUser =
    getArticleOwnerUser(article);

  return (
    ownerUser?.Id_users ||
    ownerUser?.id ||
    ownerUser?.Id_user ||
    article?.Id_users ||
    article?.id_users ||
    article?.userId ||
    article?.user_id ||
    null
  );
}

function isArticleNew(article) {
  const date =
    article?.createdAt ||
    article?.created_at ||
    null;

  if (!date) {
    return false;
  }

  const timestamp =
    new Date(date).getTime();

  if (Number.isNaN(timestamp)) {
    return false;
  }

  const sevenDays =
    7 * 24 * 60 * 60 * 1000;

  return (
    Date.now() - timestamp <=
    sevenDays
  );
}

function ArticleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Sans compte : l'annonce est visible, les actions demandent une connexion
  const { isAuthenticated, requireAuth } = useLoginPrompt();
  const { user: authUser } = useAuth();

  const [article, setArticle] =
    useState(null);

  const [
    loadedOwnerRatings,
    setLoadedOwnerRatings,
  ] = useState([]);

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [isFavorite, setIsFavorite] =
    useState(false);

  const [
    isFavoriteLoading,
    setIsFavoriteLoading,
  ] = useState(false);

  const [currentPhoto, setCurrentPhoto] =
    useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadArticle() {
      if (!id) {
        setError(
          "Identifiant de l'article manquant.",
        );

        setIsLoading(false);

        return;
      }

      setIsLoading(true);
      setError("");
      setCurrentPhoto(0);
      setLoadedOwnerRatings([]);

      try {
        const { data } =
          await client.get(
            `/articles/${id}`,
          );

        const loadedArticle =
          data?.article ??
          data?.data ??
          data;

        if (
          !loadedArticle ||
          typeof loadedArticle !==
          "object"
        ) {
          throw new Error(
            "Article introuvable",
          );
        }

        if (cancelled) {
          return;
        }

        setArticle(
          loadedArticle,
        );

        /*
         * Avis éventuellement déjà présents
         * dans la réponse de l'article.
         */
        const inlineRatings =
          Array.isArray(
            loadedArticle?.user
              ?.notations,
          )
            ? loadedArticle.user
              .notations
            : Array.isArray(
              loadedArticle?.notations,
            )
              ? loadedArticle.notations
              : [];

        setLoadedOwnerRatings(
          inlineRatings,
        );

        /*
         * Récupération centralisée du propriétaire.
         */
        const ownerId =
          getArticleOwnerId(
            loadedArticle,
          );

        /*
         * Récupération des avis du propriétaire.
         */
        // Visiteur sans compte : avis déjà inclus dans l'article
        if (ownerId && isAuthenticated) {
          try {
            const fetchedRatings =
              await getUserNotations(
                ownerId,
              );

            if (
              !cancelled &&
              Array.isArray(
                fetchedRatings,
              )
            ) {
              setLoadedOwnerRatings(
                fetchedRatings,
              );
            }
          } catch (ratingsError) {
            console.error(
              "Erreur récupération avis du propriétaire :",
              ratingsError,
            );
          }
        }

        /*
         * Récupération du favori (seulement si connecté).
         */
        try {
          const favorite = isAuthenticated
            ? await getFavorite(id)
            : null;

          if (!cancelled) {
            setIsFavorite(
              Boolean(favorite),
            );
          }
        } catch (favoriteError) {
          if (
            favoriteError.response
              ?.status !== 404
          ) {
            console.error(
              "Erreur récupération favori :",
              favoriteError,
            );
          }

          if (!cancelled) {
            setIsFavorite(false);
          }
        }
      } catch (requestError) {
        if (cancelled) {
          return;
        }

        console.error(
          "Erreur récupération article :",
          requestError,
        );

        setError(
          requestError.response?.data
            ?.message ||
          requestError.response?.data
            ?.error ||
          requestError.message ||
          "Impossible de récupérer cet article.",
        );
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadArticle();

    return () => {
      cancelled = true;
    };
  }, [id, isAuthenticated]);

  const handleFavorite =
    async () => {
      if (!requireAuth("Crée un compte ou connecte-toi pour ajouter des favoris.")) {
        return;
      }

      if (
        !id ||
        isFavoriteLoading
      ) {
        return;
      }

      setIsFavoriteLoading(true);

      try {
        if (isFavorite) {
          await removeFavorite(id);

          setIsFavorite(false);
        } else {
          await addFavorite(id);

          setIsFavorite(true);
        }
      } catch (requestError) {
        console.error(
          "Erreur gestion favori :",
          requestError,
        );
      } finally {
        setIsFavoriteLoading(
          false,
        );
      }
    };

  if (isLoading) {
    return (
      <ArticleDetailLoading />
    );
  }

  if (error || !article) {
    return (
      <ArticleDetailError
        message={error}
        onBack={() =>
          navigate(-1)
        }
      />
    );
  }

  const utilityPhotoUrls =
    getArticlePhotos(article)
      .map(normalizePhotoUrl)
      .filter(Boolean);

  const uploadedPhotoUrls =
    getUploadedArticlePhotos(
      article,
    );

  const photoUrls =
    uploadedPhotoUrls.length > 0
      ? uploadedPhotoUrls
      : utilityPhotoUrls;

  const title =
    getArticleTitle(article);

  /*
   * Partage natif (mobile) ; sinon WhatsApp en secours.
   * L'aperçu (photo, titre) vient des balises Open Graph
   * générées par le serveur pour /articles/:id.
   */
  const handleShare = async () => {
    const url = `${window.location.origin}/articles/${id}`;
    const text = `${title} – à récupérer sur Swapply`;

    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (shareError) {
        // Partage fermé par l'utilisateur : rien à faire
        if (shareError?.name === "AbortError") {
          return;
        }
      }
    }

    window.open(
      `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  const description =
    getArticleDescription(
      article,
    );

  const category =
    getArticleCategory(
      article,
    );

  const subCategory =
    getArticleSubCategory(
      article,
    );

  const state =
    getArticleState(article);

  const city =
    getArticleCity(article);

  const owner =
    getArticleOwner(article);

  const ownerUser =
    getArticleOwnerUser(
      article,
    );

  /*
   * ID UNIQUE du propriétaire.
   * C'est celui utilisé :
   * - pour les avis
   * - pour le profil
   * - pour la conversation
   */
  const ownerId =
    getArticleOwnerId(
      article,
    );

  /*
   * Article de l'utilisateur connecté :
   * pas de favori ni de proposition sur sa propre annonce.
   */
  const currentUserId =
    authUser?.Id_users ??
    getStoredUserId();

  const isOwner =
    Boolean(ownerId) &&
    Boolean(currentUserId) &&
    String(ownerId) ===
      String(currentUserId);

  const inlineOwnerRatings =
    Array.isArray(
      ownerUser?.notations,
    )
      ? ownerUser.notations
      : Array.isArray(
        article?.notations,
      )
        ? article.notations
        : [];

  const ownerRatings =
    loadedOwnerRatings.length > 0
      ? loadedOwnerRatings
      : inlineOwnerRatings;

  const ownerPhotoValue =
    ownerUser?.photos?.[0]
      ?.photo ||
    ownerUser?.photos?.[0]
      ?.photo_url ||
    ownerUser?.photos?.[0]
      ?.url ||
    null;

  const ownerPhoto =
    ownerPhotoValue
      ? normalizePhotoUrl(
        ownerPhotoValue,
      )
      : "";

  const exchangeItems =
    getArticleExchangeItems(
      article,
    );

  const isNew =
    isArticleNew(article);

  const isDonation = [
    "don",
    "donation",
  ].includes(
    article?.typeAnnonce?.nom
      ?.trim()
      ?.toLowerCase(),
  );

  const handlePreviousPhoto =
    () => {
      if (
        photoUrls.length <= 1
      ) {
        return;
      }

      setCurrentPhoto(
        (currentPhoto -
          1 +
          photoUrls.length) %
        photoUrls.length,
      );
    };

  const handleNextPhoto =
    () => {
      if (
        photoUrls.length <= 1
      ) {
        return;
      }

      setCurrentPhoto(
        (currentPhoto + 1) %
        photoUrls.length,
      );
    };

  return (
    <main className="h-full min-h-0 overflow-y-auto bg-background pb-[calc(10rem+env(safe-area-inset-bottom))] text-text md:pb-32">
      <div className="relative mx-auto w-full max-w-2xl pb-2 lg:max-w-4xl">
        <section className="relative overflow-hidden bg-background">
          <ArticleDetailHeader
            isFavorite={
              isFavorite
            }
            isFavoriteLoading={
              isFavoriteLoading
            }
            onBack={() =>
              navigate(-1)
            }
            onFavorite={
              handleFavorite
            }
            onShare={handleShare}
            showFavorite={!isOwner}
          />

          <ArticleDetailGallery
            photoUrls={
              photoUrls
            }
            currentPhoto={
              currentPhoto
            }
            onPrevious={
              handlePreviousPhoto
            }
            onNext={
              handleNextPhoto
            }
            onSelectPhoto={
              setCurrentPhoto
            }
            title={title}
            isNew={isNew}
          />

          <ArticleDetailInfo
            title={title}
            description={
              description
            }
            category={
              category
            }
            subCategory={
              subCategory
            }
            state={state}
            owner={owner}
            ownerId={
              ownerId
            }
            ownerPhoto={
              ownerPhoto
            }
            city={city}
            exchangeItems={
              exchangeItems
            }
            ownerRatings={
              ownerRatings
            }
            onOpenRatings={() => {
              if (!ownerId) {
                return;
              }

              navigate(
                `/users/${ownerId}/ratings`,
              );
            }}
          />
        </section>

        <ArticleDetailActions
          isSold={Boolean(article?.est_vendu)}
          isOwner={isOwner}
          onEdit={() =>
            navigate(
              `/articles/${id}/edit`,
            )
          }
          onReport={() => {
            if (!requireAuth("Crée un compte ou connecte-toi pour signaler une annonce.")) {
              return;
            }

            navigate(
              `/articles/${id}/report`,
            );
          }}
          isDonation={
            isDonation
          }
          onProposal={() => {
            if (!requireAuth("Crée un compte ou connecte-toi pour proposer un échange.")) {
              return;
            }

            navigate(
              `/articles/${id}/proposer`,
              {
                state: {
                  article,
                },
              },
            );
          }}
        />
      </div>
    </main>
  );
}

export default ArticleDetail;