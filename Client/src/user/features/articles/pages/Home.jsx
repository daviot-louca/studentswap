import { useCallback, useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";

import SwipeStack from "../components/SwipeStack";
import { useLoginPrompt } from "../../../../app/providers/useLoginPrompt";
import SwipeActions from "../components/SwipeActions";
import LocationPrompt from "../../../shared/location/LocationPrompt";
import { useAuth } from "../../../../app/providers/useAuth";

import { useIsDesktop } from "../../../shared/hooks/useIsDesktop";
import { isDonation } from "../utils/typeAnnonce.utils";
import { getSwipeArticles } from "../api/articles.api";

import ProposalModal from "../../proposals/components/ProposalModal";

import {
  addFavorite,
  removeFavorite,
} from "../../favorites/api/favorites.api";

function Home() {
  const outletContext = useOutletContext();
  const filters = outletContext?.filters;
  const reloadToken = outletContext?.reloadToken ?? 0;
  const includeSeen = outletContext?.includeSeen ?? false;

  const swipeStackRef = useRef(null);
  const isDesktop = useIsDesktop();

  // Position activée : on recharge pour afficher les distances
  const hasLocation = Boolean(useAuth().user?.hasLocation);

  // Sans compte : on peut parcourir, les actions ouvrent la fenêtre de connexion
  const { isAuthenticated, requireAuth } = useLoginPrompt();

  // Favoris modifiés pendant la session (prioritaires sur isFavorite du backend)
  const favoriteChangesRef = useRef(new Map());

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  /*
   * Le backend renvoie les articles par pages de 30 : on charge la
   * suivante quand il reste peu de cartes, sans démonter le swipe.
   */
  const SWIPE_PAGE_SIZE = 30;
  const articlesRef = useRef([]);
  const hasMoreRef = useRef(false);
  const loadingMoreRef = useRef(false);
  // Change à chaque rechargement complet : invalide les pages en cours
  const loadGenerationRef = useRef(0);
  const [error, setError] = useState(null);

  const [currentArticle, setCurrentArticle] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);

  const [isProposalModalOpen, setIsProposalModalOpen] =
    useState(false);

  useEffect(() => {
    const loadArticles = async () => {
      try {
        setLoading(true);
        setError(null);
        loadGenerationRef.current += 1;

        const data = await getSwipeArticles({
          ...filters,
          includeSeen,
        });

        console.log(
          "Articles pour le swipe avec filtres :",
          {
            filters,
            articles: data,
          },
        );

        articlesRef.current = data;
        hasMoreRef.current = data.length >= SWIPE_PAGE_SIZE;
        setArticles(data);
      } catch (err) {
        console.error(
          "Erreur lors du chargement des articles :",
          err,
        );

        setError(
          err.response?.data?.message ||
            err.message ||
            "Impossible de charger les articles.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadArticles();
  }, [filters, reloadToken, includeSeen, hasLocation]);

  useEffect(() => {
    if (!isProposalModalOpen) {
      return;
    }

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow =
        previousOverflow;
    };
  }, [isProposalModalOpen]);

  /*
   * useCallback : SwipeStack rappelle onArticleChange dans un
   * useEffect dépendant de cette fonction. Sans référence stable,
   * chaque re-render (ex. setIsFavorite) relançait l'effet, qui
   * remettait isFavorite à false puis refaisait la requête : boucle.
   */
  const loadMoreArticles = useCallback(async () => {
    if (!hasMoreRef.current || loadingMoreRef.current) {
      return;
    }

    loadingMoreRef.current = true;
    const generation = loadGenerationRef.current;

    try {
      // Connecté sans includeSeen : les articles vus sont exclus côté
      // serveur, la requête suivante donne directement la suite.
      // Visiteur sans compte (rien n'est marqué vu) : on décale.
      const data = await getSwipeArticles({
        ...filters,
        includeSeen,
        offset:
          includeSeen || !isAuthenticated
            ? articlesRef.current.length
            : 0,
      });

      if (generation !== loadGenerationRef.current) {
        return;
      }

      const knownIds = new Set(
        articlesRef.current.map((item) => item.Id_articles),
      );

      const newArticles = data.filter(
        (item) => !knownIds.has(item.Id_articles),
      );

      hasMoreRef.current =
        data.length >= SWIPE_PAGE_SIZE && newArticles.length > 0;

      if (newArticles.length) {
        articlesRef.current = [...articlesRef.current, ...newArticles];
        setArticles(articlesRef.current);
      }
    } catch (err) {
      console.error(
        "Erreur chargement articles suivants :",
        err,
      );
    } finally {
      loadingMoreRef.current = false;
    }
  }, [filters, includeSeen, isAuthenticated]);

  const handleArticleChange = useCallback((article) => {
    setCurrentArticle(article);

    // Plus que 5 cartes (ou fin de pile) : on précharge la suite
    const index = article
      ? articlesRef.current.findIndex(
        (item) => item.Id_articles === article.Id_articles,
      )
      : articlesRef.current.length;

    if (articlesRef.current.length - index <= 5) {
      loadMoreArticles();
    }

    // Le backend indique isFavorite dans chaque article du swipe :
    // plus besoin d'une requête par carte
    const changed = favoriteChangesRef.current.get(article?.Id_articles);

    setIsFavorite(Boolean(changed ?? article?.isFavorite));
  }, [loadMoreArticles]);

  const handleSwipe = (direction, article) => {
    console.log(
      "Swipe :",
      direction,
      article,
    );

    if (direction === "right") {
      if (!requireAuth("Crée un compte ou connecte-toi pour proposer un échange.")) {
        return;
      }

      setCurrentArticle(article);
      setIsProposalModalOpen(true);
    }
  };

  const handlePass = () => {
    swipeStackRef.current?.pass();
  };

  const handleFavorite = async () => {
    if (!requireAuth("Crée un compte ou connecte-toi pour ajouter des favoris.")) {
      return;
    }

    if (
      !currentArticle?.Id_articles ||
      favoriteLoading
    ) {
      return;
    }

    try {
      setFavoriteLoading(true);

      if (isFavorite) {
        await removeFavorite(
          currentArticle.Id_articles,
        );

        favoriteChangesRef.current.set(currentArticle.Id_articles, false);
        setIsFavorite(false);
      } else {
        await addFavorite(
          currentArticle.Id_articles,
        );

        favoriteChangesRef.current.set(currentArticle.Id_articles, true);
        setIsFavorite(true);
      }
    } catch (err) {
      console.error(
        "Erreur gestion favori :",
        err.response?.data || err,
      );
    } finally {
      setFavoriteLoading(false);
    }
  };

  const handleSwap = () => {
    if (!currentArticle) {
      return;
    }

    if (!requireAuth("Crée un compte ou connecte-toi pour proposer un échange.")) {
      return;
    }

    setIsProposalModalOpen(true);
  };

  /*
   * Raccourcis clavier sur ordinateur : ← passer, → proposer, F favori.
   * Sans tableau de dépendances : l'écouteur suit toujours la carte affichée.
   */
  useEffect(() => {
    if (!isDesktop) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (
        event.defaultPrevented ||
        event.repeat ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        loading ||
        !currentArticle ||
        isProposalModalOpen ||
        event.target.closest?.("input, textarea, select, [contenteditable='true']") ||
        document.querySelector("[role='dialog']")
      ) {
        return;
      }

      const actions = {
        ArrowLeft: handlePass,
        ArrowRight: handleSwap,
        f: handleFavorite,
        F: handleFavorite,
      };

      const action = actions[event.key];

      if (action) {
        event.preventDefault();
        action();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  return (
    <section className="relative flex h-full min-h-0 flex-col gap-3 overflow-hidden [@media(max-height:500px)]:h-auto [@media(max-height:500px)]:overflow-visible">
      <LocationPrompt />

      {loading && (
        <div className="flex min-h-0 flex-1 items-center justify-center rounded-3xl bg-white text-sm text-muted shadow-sm ring-1 ring-gray-100">
          Chargement des articles...
        </div>
      )}

      {!loading && error && (
        <div className="flex min-h-0 flex-1 items-center justify-center rounded-3xl bg-white px-6 text-center text-sm text-red-500 shadow-sm ring-1 ring-gray-100">
          {error}
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="flex min-h-0 flex-1 items-center justify-center lg:pb-2 lg:pr-2.5">
            <SwipeStack
              ref={swipeStackRef}
              articles={articles}
              onSwipe={handleSwipe}
              onArticleChange={handleArticleChange}
              trackSeen={isAuthenticated}
            />
          </div>

          {articles.length > 0 && (!isDesktop || currentArticle) && (
            <SwipeActions
              onPass={handlePass}
              onFavorite={handleFavorite}
              onSwap={handleSwap}
              isFavorite={isFavorite}
              favoriteLoading={favoriteLoading}
              isDesktop={isDesktop}
              isGift={isDonation(currentArticle?.typeAnnonce?.nom)}
            />
          )}
        </>
      )}

      <ProposalModal
        article={currentArticle}
        isOpen={isProposalModalOpen}
        onClose={() =>
          setIsProposalModalOpen(false)
        }
        onSuccess={(proposal) => {
          console.log(
            "Proposition créée :",
            proposal,
          );

          swipeStackRef.current?.next();
        }}
      />
    </section>
  );
}

export default Home;