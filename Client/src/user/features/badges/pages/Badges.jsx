import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Check } from "lucide-react";

import { getMyBadges, setFeaturedBadges } from "../api/badges.api";
import BadgeImage from "../components/BadgeImage";
import RarityPill from "../components/RarityPill";

const ALL = "Tous";
const MINE = "Obtenus";

function Badges() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [filter, setFilter] = useState(ALL);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    getMyBadges()
      .then((result) => !cancelled && setData(result))
      .catch(() => !cancelled && setError("Impossible de charger tes badges."));

    return () => {
      cancelled = true;
    };
  }, []);

  const filters = useMemo(
    () => [ALL, MINE, ...new Set((data?.badges ?? []).map(({ famille }) => famille))],
    [data],
  );

  // Obtenus d'abord, puis l'ordre du catalogue
  const badges = useMemo(
    () =>
      (data?.badges ?? [])
        .filter(
          ({ famille, debloque }) =>
            filter === ALL || (filter === MINE ? debloque : famille === filter),
        )
        .sort((a, b) => Number(b.debloque) - Number(a.debloque)),
    [data, filter],
  );

  const toggleFeatured = async (code) => {
    const current = data.badges.filter(({ enAvant }) => enAvant).map((badge) => badge.code);
    const codes = current.includes(code)
      ? current.filter((item) => item !== code)
      : [code, ...current].slice(0, 3);

    try {
      setError("");
      await setFeaturedBadges(codes);
      setData((previous) => ({
        ...previous,
        enAvant: codes,
        badges: previous.badges.map((badge) => ({
          ...badge,
          enAvant: codes.includes(badge.code),
        })),
      }));
    } catch {
      setError("Impossible de changer les badges de ton profil.");
    }
  };

  return (
    <section className="min-h-full overflow-y-auto px-1.5 pb-8 pt-1">
      <div className="mx-auto w-full max-w-5xl">
        <header className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-text bg-white"
            aria-label="Retour"
          >
            <ArrowLeft size={19} />
          </button>
          <h1 className="min-w-0 flex-1 font-display text-xl font-bold sm:text-2xl">Mes badges</h1>
          {data && (
            <p className="shrink-0 font-bold">
              {data.debloques} sur {data.total}
            </p>
          )}
        </header>

        <p className="mt-3 text-sm text-muted">
          Choisis jusqu’à 3 badges obtenus pour les afficher sur ton profil.
        </p>

        {error && (
          <p role="alert" className="mt-4 rounded-2xl border-2 border-red-400 bg-red-50 p-3 text-sm font-medium text-red-700">
            {error}
          </p>
        )}

        {!data && !error && <p className="mt-10 text-center text-sm text-muted">Chargement des badges…</p>}

        {data && (
          <>
            <div className="mt-4 flex gap-2 overflow-x-auto pb-2 lg:flex-wrap">
              {filters.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={filter === item}
                  onClick={() => setFilter(item)}
                  className={`min-h-11 shrink-0 rounded-full border-2 border-text px-4 text-sm font-bold ${
                    filter === item ? "bg-vert" : "bg-white"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            {badges.length === 0 && (
              <p className="mt-8 text-center text-sm text-muted">
                Aucun badge pour l’instant. Donne ou échange un premier objet !
              </p>
            )}

            <ul className="mt-4 grid grid-cols-2 gap-x-2 gap-y-6 min-[400px]:grid-cols-3 sm:grid-cols-4 lg:grid-cols-6">
              {badges.map((badge) => (
                <li key={badge.code} className="flex flex-col items-center text-center">
                  <BadgeImage badge={badge} className="h-28 w-28" />
                  <p className="mt-1 text-sm font-bold leading-tight">{badge.nom}</p>
                  <p className="mb-1.5 mt-0.5 text-xs leading-snug text-muted">{badge.regle}</p>
                  <RarityPill rarete={badge.rarete} />
                  {!badge.debloque && badge.objectif > 1 && (
                    <p className="mt-1.5 text-xs font-bold">
                      {badge.progression} / {badge.objectif}
                    </p>
                  )}
                  {badge.debloque && (
                    <button
                      type="button"
                      aria-pressed={badge.enAvant}
                      onClick={() => toggleFeatured(badge.code)}
                      className="mt-1 flex min-h-11 items-center gap-1 text-xs font-bold text-primary underline"
                    >
                      {badge.enAvant && <Check size={14} strokeWidth={3} />}
                      {badge.enAvant ? "Sur mon profil" : "Afficher"}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}

export default Badges;
