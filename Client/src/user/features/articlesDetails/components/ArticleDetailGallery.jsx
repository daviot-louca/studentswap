import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

function ArticleDetailGallery({
  photoUrls,
  currentPhoto,
  onPrevious,
  onNext,
  onSelectPhoto,
  title,
}) {
  const mainPhoto =
    photoUrls[currentPhoto] || null;

  return (
    <div className="relative h-[42vh] min-h-72 max-h-107.5 overflow-hidden bg-[repeating-linear-gradient(135deg,#ff6ad5_0,#ff6ad5_14px,#f85fcf_14px,#f85fcf_28px)] sm:h-[48vh] sm:max-h-[34rem]">
      {mainPhoto ? (
        <img
          src={mainPhoto}
          alt={title}
          className="h-full w-full object-contain px-8 pb-5 pt-20"
        />
      ) : (
        <div className="flex h-full items-center justify-center px-10 pb-5 pt-20">
          <div className="rounded-3xl bg-white/20 px-8 py-6 text-center backdrop-blur-sm">
            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
              📦
            </div>

            <p className="text-sm font-bold text-text">
              Aucune photo disponible
            </p>
          </div>
        </div>
      )}


      {photoUrls.length > 1 && (
        <>
          <button
            type="button"
            onClick={onPrevious}
            className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-text/80 text-white"
            aria-label="Photo précédente"
          >
            <ChevronLeft size={20} />
          </button>

          <button
            type="button"
            onClick={onNext}
            className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-text/80 text-white"
            aria-label="Photo suivante"
          >
            <ChevronRight size={20} />
          </button>

          <div className="absolute bottom-6 right-5 flex items-center gap-1.5">
            {photoUrls.map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={() =>
                  onSelectPhoto(index)
                }
                aria-label={`Afficher la photo ${index + 1}`}
                className={`rounded-full border border-text transition-all ${
                  index === currentPhoto
                    ? "h-2.5 w-5 bg-text"
                    : "h-2.5 w-2.5 bg-white"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default ArticleDetailGallery;
