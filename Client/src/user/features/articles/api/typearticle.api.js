import client from "../../../../shared/lib/api.js";

export const getTypeAnnonces = async () => {
  const response = await client.get("/typeAnnonces");
  return response.data;
};

export const getActiveTypeAnnonces = async () => {
  const response = await client.get("/typeAnnonces/actifs");
  return response.data;
};

export const getTypeAnnonceById = async (id) => {
  const response = await client.get(`/typeAnnonces/${id}`);
  return response.data;
};

export const createTypeAnnonce = async (data) => {
  const response = await client.post("/typeAnnonces", data);
  return response.data;
};

export const updateTypeAnnonce = async (id, data) => {
  const response = await client.patch(`/typeAnnonces/${id}`, data);
  return response.data;
};

export const deleteTypeAnnonce = async (id) => {
  const response = await client.delete(`/typeAnnonces/${id}`);
  return response.data;
};