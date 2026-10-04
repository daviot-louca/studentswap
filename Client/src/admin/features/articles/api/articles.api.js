import api from "../../../client.api";

export const getAdminArticles = async (params = {}) => {
  const response = await api.get("/admin/articles", {
    params,
  });

  return response.data;
};

export const getAdminArticle = async (id) => {
  const response = await api.get(`/admin/articles/${id}`);

  return response.data;
};

export const updateAdminArticle = async (id, data) => {
  const response = await api.patch(`/admin/articles/${id}`, data);

  return response.data;
};

export const deleteAdminArticle = async (id) => {
  const response = await api.delete(`/admin/articles/${id}`);

  return response.data;
};

export default {
  getAdminArticles,
  getAdminArticle,
  updateAdminArticle,
  deleteAdminArticle,
};
