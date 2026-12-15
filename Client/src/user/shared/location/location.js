import client from "../lib/api";

/*
 * Position GPS du navigateur, pour la recherche « autour de moi ».
 * Le serveur l'arrondit (~100 m) et ne la montre jamais aux autres.
 */
const GEOLOCATION_ERRORS = {
  1: "Localisation refusée. Autorise-la dans les réglages de ton navigateur.",
  2: "Position introuvable pour le moment.",
  3: "La localisation a pris trop de temps. Réessaie.",
};

export function getBrowserPosition() {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("Ton navigateur ne permet pas la localisation."));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) =>
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }),
      (error) =>
        reject(new Error(GEOLOCATION_ERRORS[error.code] || "Localisation impossible.")),
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 10 * 60 * 1000 },
    );
  });
}

export async function saveMyLocation({ latitude, longitude }) {
  const { data } = await client.put("/users/me/localisation", { latitude, longitude });

  return data;
}

export async function deleteMyLocation() {
  const { data } = await client.delete("/users/me/localisation");

  return data;
}

// Demande la position puis l'enregistre sur le profil
export async function locateAndSave() {
  const position = await getBrowserPosition();

  await saveMyLocation(position);

  return position;
}

export const formatDistance = (km) =>
  km == null ? "" : km <= 1 ? "< 1 km" : `${km} km`;
