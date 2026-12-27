import { RARITIES } from "../badges.utils";

function RarityPill({ rarete }) {
  const rarity = RARITIES[rarete] ?? RARITIES.commun;

  return (
    <span
      className={`inline-block rounded-full border-2 border-text px-2.5 py-0.5 text-xs font-bold ${rarity.className}`}
    >
      {rarity.label}
    </span>
  );
}

export default RarityPill;
