import client from "../../../shared/lib/api";

export const getMyBadges = async () => (await client.get("/badges")).data.data;

export const getUserBadges = async (userId) =>
  (await client.get(`/badges/users/${userId}`)).data.data;

export const getRecap = async (mois) =>
  (await client.get("/badges/recap", { params: mois ? { mois } : undefined })).data.data;

export const markBadgesSeen = () => client.post("/badges/vus");

export const setFeaturedBadges = (codes) => client.put("/badges/en-avant", { codes });
