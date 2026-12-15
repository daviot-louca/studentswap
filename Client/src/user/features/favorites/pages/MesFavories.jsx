import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import ProfileArticleCard from "../../profile/components/ProfilArticleCard";
import client from "../../../shared/lib/api";

function MesFavoris() {
  const navigate = useNavigate();

  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadFavorites = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await client.get("/favories");

        const data = response.data?.data ?? response.data;

        setFavorites(
          Array.isArray(data)
            ? data
            : data?.rows || data?.favorites || [],
        );
      } catch (err) {
        console.error("Erreur chargement favoris :", err);

        setError(
          err.response?.data?.message ||
          "Impossible de charger vos favoris.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadFavorites();
  }, []);

  return (
    <section className="min-h-full overflow-y-auto overflow-x-hidden overscroll-none pb-6 px-1.5 pt-1">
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
            Mes favoris
          </h1>

          <p className="mt-1 text-xs text-muted">
            Les objets que tu as enregistrés
          </p>
        </div>
      </div>

      {loading && (
        <div className="mt-6 rounded-2xl bg-white p-6 text-center shadow-sm">
          <p className="text-sm text-muted">
            Chargement des favoris...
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

      {!loading && !error && favorites.length === 0 && (
        <div className="mt-6 rounded-3xl border-2 border-text bg-white p-8 text-center shadow-[4px_4px_0_rgba(14,11,31,0.75)]">
          <div className="text-5xl">❤️</div>

          <h2 className="mt-4 font-display text-lg font-bold text-text">
            Aucun favori
          </h2>

          <p className="mt-2 text-sm leading-5 text-muted">
            Les objets que tu apprécies apparaîtront ici.
          </p>

          <button
            type="button"
            onClick={() => navigate("/")}
            className="mt-5 rounded-xl border-2 border-text bg-jaune px-5 py-3 text-sm font-bold text-text shadow-[3px_3px_0_rgba(14,11,31,0.8)]"
          >
            Découvrir des objets
          </button>
        </div>
      )}

      {!loading && !error && favorites.length > 0 && (
        <div className="mt-5 grid grid-cols-1 gap-4 min-[390px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
          {favorites.map((favorite) => {
            const article =
              favorite?.article ||
              favorite?.Article ||
              favorite;

            return (
              <ProfileArticleCard
                key={
                  favorite?.Id_favories ||
                  favorite?.Id_favorites ||
                  article?.Id_articles
                }
                article={article}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}

export default MesFavoris;
