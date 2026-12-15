import { useEffect, useState } from "react";
import { createProposal } from "../api/proposals.api";
import { getMyArticles } from "../../articles/api/articles.api";

const DEFAULT_EXCHANGE_MESSAGE =
  "Bonjour, je suis intéressé(e) par ton article. Serais-tu intéressé(e) par un échange ?";

const DEFAULT_DON_MESSAGE =
  "Bonjour, je suis intéressé(e) par ton article. Est-il toujours disponible ?";

function normalizeType(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function isDonationArticle(article) {
  const typeName = normalizeType(
    article?.typeAnnonce?.nom ??
      article?.TypeAnnonce?.nom ??
      article?.type_annonce?.nom ??
      "",
  );

  return ["don", "donation"].includes(typeName);
}

function ProposalModal({ article, isOpen, onClose, onSuccess }) {
  const isDonation = isDonationArticle(article);

  const [message, setMessage] = useState(DEFAULT_EXCHANGE_MESSAGE);
  const [myArticles, setMyArticles] = useState([]);
  const [selectedArticleId, setSelectedArticleId] = useState("");
  const [loadingArticles, setLoadingArticles] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isOpen || !article) {
      return;
    }

    let cancelled = false;

    setMessage(
      isDonation ? DEFAULT_DON_MESSAGE : DEFAULT_EXCHANGE_MESSAGE,
    );
    setMyArticles([]);
    setSelectedArticleId("");
    setError(null);
    setLoadingArticles(false);

    // Pour un don, aucun article personnel n'est nécessaire.
    if (isDonation) {
      return () => {
        cancelled = true;
      };
    }

    const loadMyArticles = async () => {
      try {
        setLoadingArticles(true);

        const articles = await getMyArticles();

        if (cancelled) return;

        const availableArticles = Array.isArray(articles)
          ? articles.filter(
              (item) =>
                item?.Id_articles !== article?.Id_articles &&
                !item?.est_vendu,
            )
          : [];

        setMyArticles(availableArticles);
        setSelectedArticleId(
          availableArticles[0]?.Id_articles ?? "",
        );
      } catch (err) {
        if (cancelled) return;

        console.error(
          "Erreur récupération de mes articles :",
          err,
        );

        setMyArticles([]);
        setSelectedArticleId("");

        setError(
          err.response?.data?.error ||
            err.response?.data?.message ||
            "Impossible de récupérer vos articles.",
        );
      } finally {
        if (!cancelled) {
          setLoadingArticles(false);
        }
      }
    };

    loadMyArticles();

    return () => {
      cancelled = true;
    };
  }, [isOpen, article, isDonation]);

  if (!isOpen || !article) {
    return null;
  }

  const handleClose = () => {
    if (loading) return;

    setMessage(
      isDonation ? DEFAULT_DON_MESSAGE : DEFAULT_EXCHANGE_MESSAGE,
    );
    setSelectedArticleId("");
    setMyArticles([]);
    setError(null);

    onClose();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading || !article?.Id_articles || !message.trim()) {
      return;
    }

    if (!isDonation && (loadingArticles || !selectedArticleId)) {
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const proposal = isDonation
        ? await createProposal(
            article.Id_articles,
            message,
            "don",
          )
        : await createProposal(
            article.Id_articles,
            message,
            "exchange",
            selectedArticleId,
          );

      if (onSuccess) {
        onSuccess(proposal);
      }

      onClose();
    } catch (err) {
      console.error(
        "Erreur création de la proposition :",
        err,
      );

      setError(
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Impossible d'envoyer votre demande. Réessayez.",
      );
    } finally {
      setLoading(false);
    }
  };

  const cannotSubmit =
    loading ||
    loadingArticles ||
    !message.trim() ||
    (!isDonation &&
      (!selectedArticleId || myArticles.length === 0));

  return (
    <div
      className="
        fixed inset-0 z-50
        flex items-end justify-center
        bg-black/50
        sm:items-center sm:p-4
      "
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="proposal-modal-title"
        className="
          flex w-full min-h-0 flex-col
          max-h-[92dvh]
          overflow-hidden
          rounded-t-3xl bg-white shadow-2xl
          sm:max-h-[min(85dvh,700px)]
          sm:max-w-md sm:rounded-3xl
        "
      >
        {/* En-tête fixe */}
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-gray-100 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2
              id="proposal-modal-title"
              className="text-lg font-bold text-text sm:text-xl"
            >
              {isDonation ? "Demander ce don" : "Proposer un troc"}
            </h2>

            <p className="mt-1 text-sm text-muted">
              {isDonation
                ? "Envoie un message à la personne qui donne cet article."
                : "Choisis un de tes articles à proposer en échange."}
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="
              flex h-9 w-9 shrink-0 items-center justify-center
              rounded-full bg-gray-100 text-xl text-gray-600
              transition hover:bg-gray-200
              disabled:cursor-not-allowed disabled:opacity-50
            "
            aria-label="Fermer la fenêtre"
          >
            ×
          </button>
        </header>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          {/* Zone centrale défilante */}
          <div
            className="
              min-h-0 flex-1 space-y-4
              overflow-y-auto overscroll-contain
              px-5 py-4 sm:px-6
            "
          >
            <div className="rounded-2xl bg-background p-3 sm:p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted">
                {isDonation ? "Don demandé" : "Article recherché"}
              </p>

              <p className="mt-1 break-words font-semibold text-text">
                {article.titre || "Article sans titre"}
              </p>

              {isDonation && (
                <p className="mt-1 text-sm text-muted">
                  Aucun article à proposer en retour.
                </p>
              )}
            </div>

            {/* Sélection uniquement pour les échanges */}
            {!isDonation && (
              <div>
                <label
                  htmlFor="proposal-article"
                  className="mb-2 block text-sm font-semibold text-text"
                >
                  Ton article à proposer
                </label>

                {loadingArticles ? (
                  <div
                    className="rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-muted"
                    role="status"
                  >
                    Chargement de tes articles...
                  </div>
                ) : myArticles.length > 0 ? (
                  <select
                    id="proposal-article"
                    value={selectedArticleId}
                    onChange={(event) =>
                      setSelectedArticleId(event.target.value)
                    }
                    disabled={loading}
                    required
                    className="
                      min-h-12 w-full rounded-2xl
                      border border-gray-200 bg-white
                      px-4 py-3 text-base text-text
                      outline-none transition
                      focus:border-primary focus:ring-2
                      focus:ring-primary/10
                      disabled:bg-gray-100
                    "
                  >
                    <option value="" disabled>
                      Sélectionne un article
                    </option>

                    {myArticles.map((myArticle) => (
                      <option
                        key={myArticle.Id_articles}
                        value={myArticle.Id_articles}
                      >
                        {myArticle.titre || "Article sans titre"}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                    Tu dois avoir au moins un autre article
                    disponible pour proposer un troc.
                  </div>
                )}
              </div>
            )}

            {/* Message */}
            <div>
              <label
                htmlFor="proposal-message"
                className="mb-2 block text-sm font-semibold text-text"
              >
                {isDonation ? "Ton message de demande" : "Message"}
              </label>

              <textarea
                id="proposal-message"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                rows={3}
                maxLength={500}
                required
                disabled={loading}
                placeholder={
                  isDonation
                    ? "Explique pourquoi cet article t'intéresse..."
                    : "Présente ton offre d'échange..."
                }
                className="
                  min-h-24 w-full resize-y rounded-2xl
                  border border-gray-200 bg-white
                  px-4 py-3 text-base text-text
                  outline-none transition
                  focus:border-primary focus:ring-2
                  focus:ring-primary/10
                  disabled:bg-gray-100
                "
              />

              <div className="mt-1 text-right text-xs text-muted">
                {message.length}/500
              </div>
            </div>

            {error && (
              <div
                className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700"
                role="alert"
              >
                {error}
              </div>
            )}
          </div>

          {/* Pied fixe : boutons toujours accessibles */}
          <footer
            className="
              flex shrink-0 gap-3 border-t border-gray-100
              bg-white px-5 pt-3 sm:px-6
              pb-[max(12px,env(safe-area-inset-bottom))]
            "
          >
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="
                min-h-12 flex-1 rounded-2xl
                border border-gray-200 bg-white
                px-3 py-3 text-sm font-semibold text-text
                transition hover:bg-gray-50
                disabled:cursor-not-allowed disabled:opacity-50
              "
            >
              Annuler
            </button>

            <button
              type="submit"
              disabled={cannotSubmit}
              className="
                min-h-12 flex-1 rounded-2xl
                bg-rose px-3 py-3 text-sm font-semibold text-white
                transition hover:bg-primary-dark
                disabled:cursor-not-allowed disabled:opacity-50
              "
            >
              {loading
                ? "Envoi..."
                : isDonation
                  ? "Envoyer ma demande"
                  : "Proposer un échange ↔"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

export default ProposalModal;