// Lieu validé par les deux et rencontre confirmée par les deux
export const isMeetingConfirmed = (rendezVous) =>
  Boolean(
    rendezVous &&
      ["confirme", "termine"].includes(rendezVous.statut) &&
      rendezVous.rencontre_demandeur_at &&
      rendezVous.rencontre_proprietaire_at,
  );
