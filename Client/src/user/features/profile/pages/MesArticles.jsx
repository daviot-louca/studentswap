import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import ProfileArticleCard from "../components/ProfilArticleCard";
import { getMyArticles } from "../api/profile.api";
import { useSocketEvent } from "../../../shared/hooks/useSocketEvent";

function MesArticles() {
  const navigate = useNavigate();

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [reloadToken, setReloadToken] = useState(0);

  // Proposition acceptée : l'article passe en "vendu" sans recharger
  useSocketEvent("proposition:updated", () => {
    setReloadToken((token) => token + 1);
  });

  useEffect(() => {
    const loadArticles = async () => {
      try {
        // Rechargement en direct : pas de chargement plein écran
        if (reloadToken === 0) {
          setLoading(true);
        }
        setError("");

        const data = await getMyArticles();

        setArticles(
          Array.isArray(data)
            ? data
            : data?.rows || data?.articles || [],
        );
      } catch (err) {
        console.error("Erreur chargement articles :", err);

        setError(
          err.response?.data?.message ||
            "Impossible de charger vos articles.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadArticles();
  }, [reloadToken]);

  return (
    <section className="min-h-full overflow-y-auto overflow-x-hidden overscroll-none pb-6 px-1.5 pt-1">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-xl font-bold text-text shadow-sm"
          >
            ←
          </button>

          <div>
            <h1 className="font-display text-xl font-bold text-text">
              Mes articles
            </h1>

            <p className="mt-1 text-xs text-muted">
              Les objets que tu proposes
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate("/create")}
          className="rounded-xl border-2 border-text bg-jaune px-3 py-2 text-xs font-bold text-text shadow-[2px_2px_0_rgba(14,11,31,0.8)]"
        >
          + Ajouter
        </button>
      </div>

      {loading && (
        <div className="mt-6 rounded-2xl bg-white p-6 text-center shadow-sm">
          <p className="text-sm text-muted">
            Chargement des articles...
          </p>
        </div>
      )}

      {!loading && error && (
        <div className="mt-6 rounded-2xl bg-white p-6 text-center shadow-sm">
          <p className="text-sm text-red-500">
            {error}
          </p>
        </div>
      )}

      {!loading && !error && articles.length === 0 && (
        <div className="mt-6 rounded-3xl border-2 border-text bg-white p-8 text-center shadow-[4px_4px_0_rgba(14,11,31,0.75)]">
          <div className="text-5xl">📦</div>

          <h2 className="mt-4 font-display text-lg font-bold text-text">
            Aucun article
          </h2>

          <p className="mt-2 text-sm leading-5 text-muted">
            Tu n'as encore proposé aucun objet.
          </p>

          <button
            type="button"
            onClick={() => navigate("/create")}
            className="mt-5 rounded-xl border-2 border-text bg-jaune px-5 py-3 text-sm font-bold text-text shadow-[3px_3px_0_rgba(14,11,31,0.8)]"
          >
            Ajouter un article
          </button>
        </div>
      )}

      {!loading && !error && articles.length > 0 && (
        <div className="mt-5 grid grid-cols-1 gap-4 min-[390px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
          {articles.map((article) => (
            <ProfileArticleCard
              key={article.Id_articles}
              article={article}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default MesArticles;
