import api from "../../../client.api";

export const getAdminCategories = async (params = {}) => {
  const response = await api.get("/admin/categories", {
    params,
  });

  return response.data;
};

export const getAdminCategory = async (id) => {
  const response = await api.get(`/admin/categories/${id}`);

  return response.data;
};

export const createAdminCategory = async (data) => {
  const response = await api.post(
    "/admin/categories",
    data,
  );

  return response.data;
};

export const updateAdminCategory = async (id, data) => {
  const response = await api.patch(
    `/admin/categories/${id}`,
    data,
  );

  return response.data;
};

export const deleteAdminCategory = async (id) => {
  const response = await api.delete(
    `/admin/categories/${id}`,
  );

  return response.data;
};

export default {
  getAdminCategories,
  getAdminCategory,
  createAdminCategory,
  updateAdminCategory,
  deleteAdminCategory,
};