import { Link } from "react-router-dom";

import { pickBadges } from "../badges.utils";
import BadgeImage from "./BadgeImage";

// Les 3 badges mis en avant sur un profil
function BadgeRow({ data, title, to }) {
  const badges = pickBadges(data);

  if (!data || (!badges.length && !to)) {
    return null;
  }

  return (
    <section className="mt-6 rounded-3xl border-2 border-text bg-white p-4 shadow-[4px_4px_0_rgba(14,11,31,0.8)]">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <h2 className="font-display text-lg font-bold text-text">{title}</h2>
        {to ? (
          <Link to={to} className="flex min-h-11 items-center text-sm font-bold text-primary underline">
            {data.debloques} sur {data.total}
          </Link>
        ) : (
          <span className="text-sm font-bold">{data.debloques} sur {data.total}</span>
        )}
      </div>

      {badges.length ? (
        <ul className="mx-auto mt-2 grid max-w-md grid-cols-3 gap-2">
          {badges.map((badge) => (
            <li key={badge.code} className="flex flex-col items-center text-center">
              <BadgeImage badge={badge} className="h-24 w-24 sm:h-28 sm:w-28" />
              <span className="mt-1 text-sm font-bold leading-tight">{badge.nom}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-1 text-sm text-muted">
          Donne ou échange un premier objet pour débloquer ton premier badge.
        </p>
      )}
    </section>
  );
}

export default BadgeRow;
