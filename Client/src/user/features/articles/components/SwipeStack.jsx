import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import ArticleCard from "./ArticleCard";
import ArticleDesktopCard from "./ArticleDesktopCard";
import { useIsDesktop } from "../../../shared/hooks/useIsDesktop";
import { addArticleVu } from "../api/articlesVus.api";

const SwipeStack = forwardRef(function SwipeStack(
  {
    articles = [],
    onSwipe,
    onArticleChange,
    // false pour un visiteur sans compte : rien n'est enregistré côté serveur
    trackSeen = true,
  },
  ref,
) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const isDesktop = useIsDesktop();

  const startX = useRef(0);
  // Vrai glissement (> 5 px) : distingue un swipe d'un simple clic
  const hasMovedRef = useRef(false);
  const currentArticle = articles[currentIndex];

  useEffect(() => {
    if (onArticleChange) {
      onArticleChange(currentArticle ?? null);
    }
  }, [currentArticle, onArticleChange]);

  const resetCard = () => {
    setDragX(0);
    setIsDragging(false);
  };

  const completeSwipe = async (direction) => {
    const article = articles[currentIndex];

    if (!article) {
      return;
    }

    if (onSwipe) {
      onSwipe(direction, article);
    }

    try {
      if (trackSeen && article.Id_articles) {
        await addArticleVu(article.Id_articles, direction);
      }
    } catch (error) {
      console.error(
        "Erreur marquage article comme vu :",
        error,
      );
    }

    // Swipe droite :
    // on garde l'article actuel affiché pour le modal.
    if (direction === "right") {
      setDragX(0);
      setIsDragging(false);
      return;
    }

    // Swipe gauche :
    // on passe directement à l'article suivant.
    setCurrentIndex((index) => index + 1);
    resetCard();
  };

  useImperativeHandle(ref, () => ({
    pass: () => completeSwipe("left"),

    next: () => {
      setCurrentIndex((index) => index + 1);
      resetCard();
    },
  }));

  const handlePointerDown = (event) => {
    startX.current = event.clientX;
    hasMovedRef.current = false;
    setIsDragging(true);
  };

  const handlePointerMove = (event) => {
    if (!isDragging) {
      return;
    }

    const distance = event.clientX - startX.current;

    /*
     * On ne capture le pointeur qu'une fois le glissement commencé :
     * capturé dès l'appui, le navigateur (à la souris) envoie le clic
     * au conteneur au lieu de la carte, qui ne s'ouvrait plus.
     */
    if (!hasMovedRef.current && Math.abs(distance) > 5) {
      hasMovedRef.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }

    setDragX(distance);
  };

  // Un clic qui termine un glissement ne doit pas ouvrir l'annonce
  const handleClickCapture = (event) => {
    if (hasMovedRef.current) {
      event.preventDefault();
      event.stopPropagation();
      hasMovedRef.current = false;
    }
  };

  const finishDrag = (distance) => {
    const threshold = 120;

    if (distance > threshold) {
      completeSwipe("right");
      return;
    }

    if (distance < -threshold) {
      completeSwipe("left");
      return;
    }

    resetCard();
  };

  const handlePointerUp = (event) => {
    if (!isDragging) {
      return;
    }

    const distance = event.clientX - startX.current;
    finishDrag(distance);
  };

  const handlePointerCancel = () => {
    resetCard();
  };

  if (!currentArticle) {
    return (
      <div className="flex min-h-107.5 items-center justify-center rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-gray-100">
        <div>
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-2xl">
            ✓
          </div>

          <h2 className="text-lg font-bold text-text">
            Tu as tout vu !
          </h2>

          <p className="mt-2 text-sm leading-6 text-muted">
            Il n'y a plus d'articles disponibles pour le moment.
          </p>
        </div>
      </div>
    );
  }

  const rotation = dragX / 20;
  const opacity = Math.max(
    0.75,
    1 - Math.abs(dragX) / 500,
  );

  return (
    <div className="relative w-full max-w-sm touch-none select-none md:max-w-xl lg:h-full lg:max-h-[46rem] lg:max-w-6xl lg:touch-pan-y">
      <div
        className="cursor-grab active:cursor-grabbing lg:h-full"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onClickCapture={handleClickCapture}
        // Bloque le drag natif du navigateur (images, liens) qui volait le swipe à la souris
        onDragStart={(event) => event.preventDefault()}
        style={{
          transform: `translateX(${dragX}px) rotate(${rotation}deg)`,
          opacity,
          transition: isDragging
            ? "none"
            : "transform 180ms ease, opacity 180ms ease",
        }}
      >
        {isDesktop ? (
          <ArticleDesktopCard
            key={currentArticle.Id_articles}
            article={currentArticle}
          />
        ) : (
          <ArticleCard article={currentArticle} />
        )}
      </div>

      {/* Mascotte affichée uniquement après 35px de swipe */}
      {Math.abs(dragX) > 35 && (
        <div className="pointer-events-none absolute left-5 top-5 rounded-xl px-4 py-2">
          {dragX > 0 ? (
            <img
              src="/images/MascotteMatch.webp"
              alt="mascotte qui aime l'article"
              className="w-20"
            />
          ) : (
            <img
              src="/images/Mascottebof.webp"
              alt="mascotte qui n'aime pas l'article"
              className="w-20"
            />
          )}
        </div>
      )}
    </div>
  );
});

export default SwipeStack;
