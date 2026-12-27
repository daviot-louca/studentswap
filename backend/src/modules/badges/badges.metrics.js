/*
 * Mesures des badges : fonctions pures, à partir des faits chargés par
 * badges.service.js. Toutes les dates sont lues en heure de Paris.
 */

const DAY = 24 * 60 * 60 * 1000;

const PARIS = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Paris",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export const parisParts = (date) => {
  const parts = Object.fromEntries(
    PARIS.formatToParts(new Date(date)).map(({ type, value }) => [type, Number(value)]),
  );
  const { year, month, day, hour, minute } = parts;
  // Numéro du jour civil, indépendant du fuseau et du changement d'heure
  const dayIndex = Math.round(Date.UTC(year, month - 1, day) / DAY);

  return {
    year,
    month,
    day,
    hour,
    minute,
    dayIndex,
    weekday: new Date(dayIndex * DAY).getUTCDay(),
    monthIndex: year * 12 + month - 1,
    // Le 1er janvier 1970 est un jeudi : semaines du lundi au dimanche
    weekIndex: Math.floor((dayIndex + 3) / 7),
  };
};

const dayIndexOf = (year, month, day) => Math.round(Date.UTC(year, month - 1, day) / DAY);

// Dimanche de Pâques (algorithme de Butcher)
export const easterIndex = (year) => {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;

  return dayIndexOf(year, Math.floor(n / 31), (n % 31) + 1);
};

const SYNODIC = 29.530588853;
const NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);

const isFullMoon = (date) => {
  const age = (((new Date(date).getTime() - NEW_MOON) / DAY) % SYNODIC + SYNODIC) % SYNODIC;
  return Math.abs(age - SYNODIC / 2) <= 0.75;
};

const SEASONS = [0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 0];

const countBy = (items, key) => {
  const counts = new Map();
  for (const item of items) {
    const value = key(item);
    counts.set(value, (counts.get(value) || 0) + 1);
  }
  return counts;
};

const maxCount = (items, key) => Math.max(0, ...countBy(items, key).values());

const longestRun = (values) => {
  const sorted = [...new Set(values)].sort((a, b) => a - b);
  let best = 0;
  let run = 0;
  sorted.forEach((value, index) => {
    run = index > 0 && value === sorted[index - 1] + 1 ? run + 1 : 1;
    best = Math.max(best, run);
  });
  return best;
};

const average = (values) =>
  values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;

/**
 * @param {object} facts
 * @param {Array} facts.remises objets remis et reçus :
 *   { date, demandeAt, type: "don" | "exchange", donne, categorie, autreId, autreVilleId, distanceKm }
 *   donne = un objet du membre est parti (toujours vrai pour un échange)
 */
export const computeMetrics = ({
  user,
  remises,
  problemes = [],
  avisRecus = [],
  avisLaisses = 0,
  avisLaissesDates = [],
  annonces = [],
  rendezVous = 0,
  abonnes = 0,
  reponsesRapides = 0,
  rang = Infinity,
  objet10000 = false,
  now = new Date(),
}) => {
  const all = remises.map((remise) => ({ ...remise, at: parisParts(remise.date) }));
  const partis = all.filter((remise) => remise.donne);
  const dons = partis.filter((remise) => remise.type === "don");
  const trocs = all.filter((remise) => remise.type === "exchange");
  const metrics = {};

  const count = (name, items, test) => {
    metrics[name] = test ? items.filter(test).length : items.length;
  };
  const on = (name, items, test) => count(name, items, ({ at, ...remise }) => test(at, remise));
  const date = (month, day) => (at) => at.month === month && at.day === day;

  // Don et troc
  for (const [name, items] of [["dons", dons], ["trocs", trocs]]) {
    metrics[name] = items.length;
    metrics[`${name}Jour`] = maxCount(items, ({ at }) => at.dayIndex);
    metrics[`${name}Mois`] = maxCount(items, ({ at }) => at.monthIndex);
    metrics[`${name}Semaines`] = longestRun(items.map(({ at }) => at.weekIndex));
  }
  metrics.equilibre = Math.min(dons.length, trocs.length);
  metrics.mascotte = metrics.equilibre;

  const donMonths = new Set(dons.map(({ at }) => at.monthIndex));
  metrics.doubleJeu = trocs.some(({ at }) => donMonths.has(at.monthIndex)) ? 1 : 0;

  // Catégories des objets donnés ou échangés
  const categories = countBy(
    partis.filter(({ categorie }) => categorie && categorie !== "Autres"),
    ({ categorie }) => categorie,
  );
  metrics.categories = categories.size;
  for (const [categorie, total] of categories) {
    metrics[`categorie:${categorie}`] = total;
  }

  // Confiance
  const notes = avisRecus.map(({ note }) => note);
  const moyenne = average(notes);
  metrics.profilComplet = user.photo && user.villeId ? 1 : 0;
  metrics.avisRecus = notes.length;
  metrics.avisLaisses = avisLaisses;
  metrics.avis48 = moyenne >= 4.8 ? notes.length : 0;
  metrics.avis49 = moyenne >= 4.9 ? notes.length : 0;
  metrics.avis5 = notes.filter((note) => note === 5).length;
  metrics.annoncesPhotos = annonces.filter(({ photos }) => photos >= 3).length;
  metrics.rendezVous = rendezVous;
  metrics.reponsesRapides = reponsesRapides;
  count("express", all, ({ date: remisAt, demandeAt }) => {
    const delay = new Date(remisAt) - new Date(demandeAt);
    return delay >= 0 && delay <= 2 * DAY;
  });
  const dernierProbleme = Math.max(0, ...problemes.map((value) => new Date(value).getTime()));
  count("sansProbleme", all, ({ date: remisAt }) => new Date(remisAt).getTime() > dernierProbleme);
  metrics.remises49 = moyenne >= 4.9 ? all.length : 0;

  // Quartier
  count("remisesVille", all, ({ autreVilleId }) => user.villeId && autreVilleId === user.villeId);
  const distance = (test) => ({ distanceKm }) => distanceKm != null && test(distanceKm);
  count("remisesProches", all, distance((km) => km < 1));
  count("remises5km", all, distance((km) => km > 5));
  count("remises20km", all, distance((km) => km > 20));
  count("remises50km", all, distance((km) => km > 50));
  metrics.abonnes = abonnes;
  metrics.personnes = new Set(all.map(({ autreId }) => autreId).filter(Boolean)).size;
  metrics.villes = new Set(all.map(({ autreVilleId }) => autreVilleId).filter(Boolean)).size;

  // Rythme : un mois est actif avec une annonce publiée ou un objet remis
  const annonceParts = annonces.map((annonce) => parisParts(annonce.date));
  metrics.moisSuite = longestRun([
    ...all.map(({ at }) => at.monthIndex),
    ...annonceParts.map(({ monthIndex }) => monthIndex),
  ]);
  metrics.partisMois = maxCount(partis, ({ at }) => at.monthIndex);
  on("midi", all, ({ hour }) => hour === 12 || hour === 13);
  on("matin", all, ({ hour }) => hour >= 5 && hour < 9);
  on("dimanche", all, ({ weekday }) => weekday === 0);
  metrics.weekend = maxCount(
    all.filter(({ at }) => at.weekday === 0 || at.weekday === 6),
    ({ at }) => at.weekIndex,
  );
  const inscription = parisParts(user.createdAt);
  const today = parisParts(now);
  metrics.anciennete =
    today.year -
    inscription.year -
    (today.month < inscription.month ||
    (today.month === inscription.month && today.day < inscription.day)
      ? 1
      : 0);
  metrics.premiers100 = rang <= 100 ? 1 : 0;
  metrics.premiers1000 = rang <= 1000 ? 1 : 0;

  // Fêtes et saisons
  on("debutJanvier", all, ({ month, day }) => month === 1 && day <= 7);
  on("printemps", all, date(3, 20));
  on("juillet", all, ({ month }) => month === 7);
  on("aout", all, ({ month }) => month === 8);
  // L'équinoxe d'automne tombe le 22 ou le 23 septembre
  on("automne", all, ({ month, day }) => month === 9 && (day === 22 || day === 23));
  on("epiphanie", all, date(1, 6));
  on("chandeleur", all, date(2, 2));
  on("saintValentin", dons, date(2, 14));
  on("mardiGras", all, ({ year, dayIndex }) => dayIndex === easterIndex(year) - 47);
  on("premierAvril", all, date(4, 1));
  on("paques", all, ({ year, dayIndex }) => Math.abs(dayIndex - easterIndex(year)) <= 1);
  on("premierMai", all, date(5, 1));
  on("musique", all, date(6, 21));
  on("rentree", dons, ({ month }, { categorie }) => month === 9 && categorie === "Fourniture scolaire");
  on("halloween", all, date(10, 31));
  on("reveillon", all, date(12, 31));
  on("terre", dons, date(4, 22));
  on("voisins", all, ({ month, day, weekday }) => month === 5 && weekday === 5 && day > 24);
  on("quatorzeJuillet", all, date(7, 14));
  // Vendredi qui suit le quatrième jeudi de novembre
  on("blackFriday", all, ({ month, day, weekday }) => month === 11 && weekday === 5 && day >= 23 && day <= 29);
  on("noel", dons, ({ month, day }) => month === 12 && day >= 20 && day <= 24);
  metrics.avent = maxCount(
    all.filter(({ at }) => at.month === 12 && at.day <= 24),
    ({ at }) => at.year,
  );
  metrics.saisons = new Set(all.map(({ at }) => SEASONS[at.month - 1])).size;
  on("bissextile", all, date(2, 29));

  // Secrets
  metrics.heureMiroir = annonceParts.filter(({ hour, minute }) => hour === 11 && minute === 11).length;
  count("pleineLune", all, ({ date: remisAt }) => isFullMoon(remisAt));
  on("vendredi13", all, ({ weekday, day }) => weekday === 5 && day === 13);
  metrics.objet10000 = objet10000 ? 1 : 0;

  const activite = [
    ...all.map((remise) => remise.date),
    ...annonces.map((annonce) => annonce.date),
    ...avisLaissesDates,
  ]
    .map((value) => new Date(value).getTime())
    .sort((a, b) => a - b);
  metrics.phenix = activite.some((time, index) => index > 0 && time - activite[index - 1] >= 182 * DAY)
    ? 1
    : 0;

  return metrics;
};

/*
 * Badges obtenus et progression. Les badges de collection dépendent des
 * autres : ils sont évalués en dernier, jusqu'à ce que plus rien ne change.
 */
export const evaluateBadges = (catalog, metrics, owned = new Set()) => {
  const unlocked = new Set(owned);
  const familles = new Set(catalog.map(({ famille }) => famille));
  familles.delete("Secrets");

  const collection = () => ({
    badges: unlocked.size,
    familles: new Set(
      catalog
        .filter(({ code, famille }) => unlocked.has(code) && familles.has(famille))
        .map(({ famille }) => famille),
    ).size,
  });

  let values = { ...metrics, ...collection() };
  let previous;

  do {
    previous = unlocked.size;
    for (const { code, mesure, objectif } of catalog) {
      if ((values[mesure] || 0) >= objectif) unlocked.add(code);
    }
    values = { ...metrics, ...collection() };
  } while (unlocked.size > previous);

  return { unlocked, values };
};
