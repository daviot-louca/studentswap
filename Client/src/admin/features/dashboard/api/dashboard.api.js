import api from "../../../../user/shared/lib/api.js";

export const getAdminDashboard = async () => {
  const response = await api.get("/admin/dashboard");

  return response.data;
};

export default {
  getAdminDashboard,
};
