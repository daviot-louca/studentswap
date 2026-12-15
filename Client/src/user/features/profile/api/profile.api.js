import client from "../../../shared/lib/api";
import { compressImage } from "../../../shared/lib/compressImage";

export const getMyProfile = async () => {
  const response = await client.get("/users/me");

  return response.data?.user ?? response.data?.data ?? response.data;
};

export const exportMyData = async () => {
  const response = await client.get("/users/me/export");
  return response.data?.data ?? response.data;
};

export const getPublicProfile = async (userId) => {
  const response = await client.get(`/users/${userId}/public`);
  return response.data?.user ?? response.data?.data ?? response.data;
};

export const searchUsers = async (query) => {
  const response = await client.get("/users/search", {
    params: { q: query },
  });

  return response.data?.users ?? [];
};

export const getUserNotations = async (userId) => {
  const response = await client.get(`/notations/user/${userId}`);
  return response.data?.data ?? response.data?.notations ?? [];
};

export const getSubscriptionStatus = async (userId) => {
  const response = await client.get(`/subscriptions/${userId}/status`);
  return response.data?.data ?? response.data;
};

export const subscribeToUser = async (userId) => {
  const response = await client.post(`/subscriptions/${userId}`);
  return response.data?.data ?? response.data;
};

export const unsubscribeFromUser = async (userId) => {
  const response = await client.delete(`/subscriptions/${userId}`);
  return response.data?.data ?? response.data;
};

export const reportUser = async ({ userId, motif, description }) => {
  const response = await client.post("/reports/user", {
    Id_user_signale: userId,
    motif,
    description: description || undefined,
  });

  return response.data?.data ?? response.data;
};

export const getMyPhotos = async () => {
  const response = await client.get("/userPhotos");
  return response.data?.photos ?? response.data?.data ?? [];
};

export const uploadMyPhoto = async (file) => {
  const formData = new FormData();
  formData.append("photo", await compressImage(file));

  const response = await client.post("/userPhotos", formData);
  return response.data?.photo ?? response.data?.data ?? response.data;
};

export const deleteMyPhoto = async (photoId) => {
  const response = await client.delete(`/userPhotos/${photoId}`);
  return response.data;
};

export const deleteMyAccount = async () => {
  const response = await client.delete("/users/me");
  return response.data;
};

export const updateMyProfile = async (data) => {
  const response = await client.patch("/users/me", data);

  return response.data?.user ?? response.data?.data ?? response.data;
};

export const getMyArticles = async () => {
  const response = await client.get("/articles/mine");

  return response.data?.data ?? response.data?.articles ?? response.data;
};

export const getMyReports = async () => {
  const response = await client.get("/reports/me");

  return response.data?.data ?? response.data?.reports ?? response.data;
};

export const getNotationForProposition = async (propositionId) => {
  const response = await client.get(`/notations/proposition/${propositionId}`);
  return response.data?.data ?? null;
};

export const createNotation = async ({
  userId,
  note,
  commentaire,
  propositionId,
}) => {
  const response = await client.post("/notations", {
    Id_users: userId,
    note,
    commentaire: commentaire?.trim() || undefined,
    Id_propositions_troc: propositionId,
  });

  return response.data?.data ?? response.data;
};

export const getVilles = async () => {
  const response = await client.get("/villes");

  return response.data?.data ?? response.data?.villes ?? response.data;
};

export const getMySubscriptions = async () => {
  const response = await client.get("/subscriptions");

  return response.data?.data ?? [];
};
