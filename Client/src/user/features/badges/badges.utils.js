export const RARITIES = {
  commun: { label: "Commun", className: "bg-[#E4E1F2] text-text" },
  rare: { label: "Rare", className: "bg-[#7FB2FF] text-text" },
  epique: { label: "Épique", className: "bg-[#6A1FD6] text-white" },
  legendaire: { label: "Légendaire", className: "bg-[#FFD23A] text-text" },
  mythique: { label: "Mythique", className: "bg-rose text-text" },
};

const ORDER = Object.keys(RARITIES);

export const sortByRarity = (badges) =>
  [...badges].sort((a, b) => ORDER.indexOf(b.rarete) - ORDER.indexOf(a.rarete));

export const pickBadges = (data) =>
  (data?.enAvant ?? [])
    .map((code) => data.badges.find((badge) => badge.code === code))
    .filter(Boolean);

// « 2026-12 » donne « décembre »
export const monthName = (mois) =>
  new Intl.DateTimeFormat("fr-FR", { month: "long", timeZone: "UTC" }).format(
    new Date(`${mois}-01T00:00:00Z`),
  );

export const plural = (count, singular, pluralForm = `${singular}s`) =>
  count > 1 ? pluralForm : singular;
