import api from "../../../client.api";

export const getAdminReports = async (params = {}) => {
  const response = await api.get("/admin/reports", {
    params,
  });

  return response.data;
};

export const getAdminReport = async (id) => {
  const response = await api.get(`/admin/reports/${id}`);

  return response.data;
};

export const updateAdminReport = async (id, data) => {
  const response = await api.patch(`/admin/reports/${id}`, data);

  return response.data;
};

export const deleteAdminReport = async (id) => {
  const response = await api.delete(`/admin/reports/${id}`);

  return response.data;
};

export default {
  getAdminReports,
  getAdminReport,
  updateAdminReport,
  deleteAdminReport,
};
