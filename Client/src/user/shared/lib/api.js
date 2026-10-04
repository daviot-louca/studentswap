import api from "../../../app/api/api.js";

const userClient = {
  get: (...args) => api.get(...args),
  post: (...args) => api.post(...args),
  put: (...args) => api.put(...args),
  patch: (...args) => api.patch(...args),
  delete: (...args) => api.delete(...args),
};

export default userClient;