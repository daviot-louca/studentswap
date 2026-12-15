/*
 * Les rendez-vous sont en heure de Paris
 * (même calcul que backend/src/utils/parisTime.js).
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

const getParisOffset = (timestamp) => {
  const parts = getParisParts(new Date(timestamp));

  return (
    Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute) -
    timestamp
  );
};

export const parisDateTimeToDate = (dateString, timeString) => {
  const [year, month, day] = dateString.split("-").map(Number);
  const [hour, minute] = timeString.split(":").map(Number);
  const asUtc = Date.UTC(year, month - 1, day, hour, minute);
  const firstGuess = asUtc - getParisOffset(asUtc);

  return new Date(asUtc - getParisOffset(firstGuess));
};

export const getParisDateString = (date) => {
  const parts = getParisParts(date);

  return `${parts.year}-${parts.month}-${parts.day}`;
};

export const formatDateTime = (date) =>
  new Intl.DateTimeFormat("fr-FR", {
    timeZone: TIME_ZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
