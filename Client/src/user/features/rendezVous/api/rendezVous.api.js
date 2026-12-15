import client from "../../../shared/lib/api";

export async function getPropositionRendezVous(propositionId) {
  const { data } = await client.get(`/rendez-vous/proposition/${propositionId}`);

  return data?.rendezVous ?? null;
}

export async function createRendezVous(payload) {
  const { data } = await client.post("/rendez-vous", payload);

  return data?.rendezVous ?? null;
}

// action : confirmer | annuler | rencontre | absence
export async function rendezVousAction(id, action) {
  const { data } = await client.post(`/rendez-vous/${id}/${action}`);

  return data?.rendezVous ?? null;
}
