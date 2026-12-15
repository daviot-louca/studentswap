import api from "../../../client.api";

export const getAdminPointsSwap = async () => {
  const response = await api.get("/admin/points-swap");

  return response.data?.pointsSwap ?? [];
};

export const createAdminPointSwap = async (payload) => {
  const response = await api.post("/admin/points-swap", payload);

  return response.data?.pointSwap;
};

export const updateAdminPointSwap = async (id, payload) => {
  const response = await api.patch(`/admin/points-swap/${id}`, payload);

  return response.data?.pointSwap;
};

export const deleteAdminPointSwap = async (id) => {
  const response = await api.delete(`/admin/points-swap/${id}`);

  return response.data;
};
