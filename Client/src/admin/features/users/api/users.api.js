import api from "../../../client.api";

export const getAdminUsers = async (params = {}) => {
  const response = await api.get("/admin/users", {
    params,
  });

  return response.data;
};

export const getAdminUser = async (id) => {
  const response = await api.get(`/admin/users/${id}`);

  return response.data;
};

export const updateAdminUser = async (id, data) => {
  const response = await api.patch(`/admin/users/${id}`, data);

  return response.data;
};

export const deleteAdminUser = async (id) => {
  const response = await api.delete(`/admin/users/${id}`);

  return response.data;
};
