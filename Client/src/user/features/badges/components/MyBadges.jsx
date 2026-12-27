import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

import { getMyBadges, getRecap, markBadgesSeen, setFeaturedBadges } from "../api/badges.api";
import { monthName } from "../badges.utils";
import BadgeRow from "./BadgeRow";
import BadgeUnlocked from "./BadgeUnlocked";

// Bloc du profil : récap du mois, badges en avant et badge débloqué
function MyBadges() {
  const [data, setData] = useState(null);
  const [recap, setRecap] = useState(null);
  const [unlocked, setUnlocked] = useState([]);

  useEffect(() => {
    let cancelled = false;

    // En cas d'erreur, le profil s'affiche sans les badges
    const load = async () => {
      const badges = await getMyBadges().catch(() => null);
      if (cancelled || !badges) return;
      setData(badges);
      setUnlocked(badges.badges.filter(({ nouveau }) => nouveau));

      const month = await getRecap().catch(() => null);
      if (!cancelled) setRecap(month);
    };

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  const close = () => {
    setUnlocked([]);
    markBadgesSeen().catch(() => {});
  };

  const feature = async (code) => {
    close();
    const codes = [code, ...data.enAvant.filter((item) => item !== code)].slice(0, 3);
    try {
      await setFeaturedBadges(codes);
      setData((current) => ({ ...current, enAvant: codes }));
    } catch {
      // Le badge reste débloqué : il pourra être choisi depuis la collection
    }
  };

  return (
    <>
      {recap && !recap.vide && (
        <Link
          to="/profile/recap"
          className="mt-6 flex items-center gap-4 rounded-3xl border-2 border-text bg-rose p-4 text-text shadow-[4px_4px_0_rgba(14,11,31,0.8)]"
        >
          <img src="/images/MascotteMatch.webp" alt="" className="h-16 w-16 object-contain" />
          <span className="min-w-0 flex-1">
            <span className="block font-display text-base font-bold sm:text-lg">
              Ton mois : {monthName(recap.mois)}
            </span>
            <span className="block text-sm">Ton récap est prêt</span>
          </span>
          <ChevronRight size={22} strokeWidth={2.6} />
        </Link>
      )}

      <BadgeRow data={data} title="Mes badges" to="/profile/badges" />

      {unlocked.length > 0 && (
        <BadgeUnlocked badges={unlocked} onFeature={feature} onClose={close} />
      )}
    </>
  );
}

export default MyBadges;
