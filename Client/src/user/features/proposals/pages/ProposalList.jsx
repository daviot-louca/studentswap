import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Check, X } from "lucide-react";

import { getProposals, updateProposal } from "../api/proposals.api";
import { getStoredCurrentUserId } from "../../conversations/utils/conversations.utils";
import { useSocketEvent } from "../../../shared/hooks/useSocketEvent";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

function photoUrl(article) {
  const value =
    article?.photos?.[0]?.url ||
    article?.photos?.[0]?.photo ||
    "";

  if (!value || value.startsWith("http")) {
    return value;
  }

  return `${API_URL}${value.startsWith("/") ? "" : "/"}${value}`;
}

function statusLabel(status) {
  return (
    {
      en_attente: "En attente",
      acceptee: "Acceptée",
      refusee: "Refusée",
      annulee: "Annulée",
    }[status] || status
  );
}

function ProposalList() {
  const navigate = useNavigate();

  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState("");

  const loadProposals = async ({ silent = false } = {}) => {
    try {
      if (!silent) {
        setLoading(true);
      }
      setError("");

      const currentUserId = getStoredCurrentUserId();
      const allProposals = await getProposals();

      const receivedPendingProposals = allProposals.filter(
        (proposal) => {
          const requestedArticleOwnerId =
            proposal.article?.Id_users ??
            proposal.article?.user?.Id_users;

          const senderId =
            proposal.Id_users ??
            proposal.user?.Id_users;

          return (
            currentUserId &&
            requestedArticleOwnerId &&
            senderId &&
            String(requestedArticleOwnerId) ===
              String(currentUserId) &&
            String(senderId) !== String(currentUserId) &&
            proposal.statut === "en_attente"
          );
        },
      );

      setProposals(receivedPendingProposals);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.response?.data?.error ||
          "Impossible de charger les propositions.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProposals();
  }, []);

  // Nouvelle demande, annulation... : la liste suit en direct
  useSocketEvent("proposition:updated", () => {
    loadProposals({ silent: true });
  });

  const handleStatus = async (proposal, status) => {
    if (actionId) {
      return;
    }

    try {
      setActionId(proposal.Id_propositions_troc);

      await updateProposal(
        proposal.Id_propositions_troc,
        status,
      );

      setProposals((current) =>
        current.filter(
          (item) =>
            item.Id_propositions_troc !==
            proposal.Id_propositions_troc,
        ),
      );
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.response?.data?.error ||
          "Impossible de modifier la proposition.",
      );
    } finally {
      setActionId("");
    }
  };

  return (
    <section className="min-h-full overflow-y-auto pb-6 px-1.5 pt-1">
      {/* En-tête */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-xl font-bold shadow-sm"
          aria-label="Retour"
        >
          <ArrowLeft size={19} />
        </button>

        <div>
          <h1 className="font-display text-xl font-bold">
            Matchs
          </h1>

          <p className="mt-1 text-xs text-muted">
            Demandes d'échange reçues
          </p>
        </div>
      </div>

      {/* Erreur */}
      {error && (
        <div className="mt-5 rounded-xl border-2 border-red-300 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Chargement */}
      {loading && (
        <div className="mt-6 rounded-2xl bg-white p-6 text-center text-sm text-muted">
          Chargement des propositions...
        </div>
      )}

      {/* Aucune proposition */}
      {!loading && !error && proposals.length === 0 && (
        <div className="mt-6 rounded-3xl border-2 border-text bg-white p-8 text-center shadow-[4px_4px_0_rgba(14,11,31,0.75)]">
          <div className="text-5xl">🤝</div>

          <h2 className="mt-4 font-display text-lg font-bold">
            Aucune demande reçue
          </h2>

          <p className="mt-2 text-sm text-muted">
            Les demandes faites sur tes articles apparaîtront ici.
          </p>
        </div>
      )}

      {/* Liste des propositions */}
      <div className="mt-5 space-y-3">
        {proposals.map((proposal) => {
          const requestedArticle = proposal.article;
          const offeredArticle = proposal.articlePropose;

          return (
            <article
              key={proposal.Id_propositions_troc}
              className="rounded-2xl border-2 border-text bg-white p-4 shadow-[3px_3px_0_rgba(14,11,31,0.8)]"
            >
              {/* Article demandé */}
              <button
                type="button"
                onClick={() =>
                  navigate(
                    `/articles/${requestedArticle?.Id_articles}`,
                  )
                }
                className="flex w-full items-center gap-3 text-left"
              >
                {photoUrl(requestedArticle) ? (
                  <img
                    src={photoUrl(requestedArticle)}
                    alt=""
                    className="h-16 w-16 rounded-xl object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-xl text-2xl">
                    📦
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                    Demande reçue
                  </p>

                  <p className="truncate font-display text-sm font-bold">
                    {requestedArticle?.titre || "Article"}
                  </p>

                  <p className="mt-1 text-xs text-muted">
                    {proposal.type === "don"
                      ? "Demande de don"
                      : "Proposition d'échange"}
                  </p>
                </div>

                <span className="shrink-0 rounded-full bg-background px-2 py-1 text-[11px] font-bold">
                  {statusLabel(proposal.statut)}
                </span>
              </button>

              {/* Article proposé en échange */}
              {offeredArticle && (
                <p className="mt-3 rounded-xl bg-background px-3 py-2 text-xs text-muted">
                  Article proposé :{" "}
                  <strong className="text-text">
                    {offeredArticle.titre}
                  </strong>
                </p>
              )}

              {/* Message de l'utilisateur */}
              {proposal.message && (
                <p className="mt-3 whitespace-pre-line text-sm text-text">
                  {proposal.message}
                </p>
              )}

              {/* Actions */}
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleStatus(proposal, "acceptee")
                  }
                  disabled={Boolean(actionId)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-text bg-emerald-300 px-3 py-2 text-xs font-bold disabled:opacity-50"
                >
                  <Check size={15} />
                  Accepter
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleStatus(proposal, "refusee")
                  }
                  disabled={Boolean(actionId)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-text bg-rose px-3 py-2 text-xs font-bold disabled:opacity-50"
                >
                  <X size={15} />
                  Refuser
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default ProposalList;