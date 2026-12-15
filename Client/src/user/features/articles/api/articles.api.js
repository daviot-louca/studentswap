import client from "../../../shared/lib/api";

export async function getArticles() {
  const response = await client.get("/articles");
  const data = response.data;

  console.log("Réponse API articles :", data);

  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.articles)) {
    return data.articles;
  }

  if (Array.isArray(data?.articles?.data)) {
    return data.articles.data;
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  return [];
}

export async function getSwipeArticles(filters = {}) {
  const params = {};

  if (filters.search?.trim()) {
    params.search = filters.search.trim();
  }

  if (filters.category) {
    params.Id_categories = filters.category;
  }

  if (filters.Id_subCategories) {
    params.Id_subCategories = filters.Id_subCategories;
  }

  if (filters.Id_etatArticle) {
    params.Id_etatArticle = filters.Id_etatArticle;
  }

  if (filters.Id_typeAnnonce) {
    params.Id_typeAnnonce = filters.Id_typeAnnonce;
  }

  if (filters.region) {
    params.region = filters.region;
  }

  if (filters.Id_villes) {
    params.Id_villes = filters.Id_villes;
  }

  // Autour de moi : rayon en km (position du profil ou du navigateur)
  if (filters.rayon) {
    params.rayon = filters.rayon;
  }

  if (filters.lat && filters.lng) {
    params.lat = filters.lat;
    params.lng = filters.lng;
  }

  if (filters.includeSeen) {
    params.includeSeen = "true";
  }

  if (filters.offset) {
    params.offset = filters.offset;
  }

  const response = await client.get("/articles/swipe", {
    params,
  });

  const data = response.data;

  console.log("Filtres envoyés à l'API swipe :", params);
  console.log("Réponse API articles swipe :", data);

  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.articles)) {
    return data.articles;
  }

  if (Array.isArray(data?.articles?.data)) {
    return data.articles.data;
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  return [];
}

export async function getMyArticles() {
  const response = await client.get("/articles/mine");
  const data = response.data;

  console.log("Réponse API mes articles :", data);

  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.articles)) {
    return data.articles;
  }

  if (Array.isArray(data?.articles?.data)) {
    return data.articles.data;
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  return [];
}

export async function getArticleById(id) {
  const response = await client.get(`/articles/${id}`);

  return response.data?.article ?? response.data?.data ?? response.data;
}

export async function updateArticle(id, data) {
  const response = await client.patch(`/articles/${id}`, data);

  return response.data?.article ?? response.data?.data ?? response.data;
}

export async function deleteArticle(id) {
  const response = await client.delete(`/articles/${id}`);

  return response.data;
}
