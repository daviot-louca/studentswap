/*
 * Les créneaux des points Swap sont en heure de Paris, quel que soit
 * le fuseau du serveur. Ces fonctions convertissent sans dépendance,
 * changements d'heure été / hiver compris.
 */
const TIME_ZONE = "Europe/Paris";

const partsFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: TIME_ZONE,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

const getParisParts = (date) =>
  Object.fromEntries(
    partsFormatter.formatToParts(date).map((part) => [part.type, part.value]),
  );

// Écart (ms) entre l'heure de Paris et UTC à un instant donné
const getParisOffset = (timestamp) => {
  const parts = getParisParts(new Date(timestamp));

  return (
    Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute) -
    timestamp
  );
};

// "2026-10-28" + "12:00" (heure de Paris) => Date
export const parisDateTimeToDate = (dateString, timeString) => {
  const [year, month, day] = dateString.split("-").map(Number);
  const [hour, minute] = timeString.split(":").map(Number);
  const asUtc = Date.UTC(year, month - 1, day, hour, minute);

  // Deux passes : l'écart peut changer autour du changement d'heure
  const firstGuess = asUtc - getParisOffset(asUtc);

  return new Date(asUtc - getParisOffset(firstGuess));
};

// Jour de la semaine d'une date "AAAA-MM-JJ" : lundi = 1 … dimanche = 7
export const isoWeekday = (dateString) => {
  const [year, month, day] = dateString.split("-").map(Number);
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();

  return weekday === 0 ? 7 : weekday;
};

// « mardi 28 octobre à 12:00 »
export const formatParisDateTime = (date) =>
  new Intl.DateTimeFormat("fr-FR", {
    timeZone: TIME_ZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);

export const formatParisTime = (date) =>
  new Intl.DateTimeFormat("fr-FR", {
    timeZone: TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
