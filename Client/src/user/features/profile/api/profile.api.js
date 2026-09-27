import client from "../../../../shared/lib/api";

export const getMyProfile = async () => {
  const response = await client.get("/users/me");

  return response.data?.user ?? response.data?.data ?? response.data;
};

export const updateMyProfile = async (data) => {
  const response = await client.patch("/users/me", data);

  return response.data?.user ?? response.data?.data ?? response.data;
};

export const getMyArticles = async () => {
  const response = await client.get("/articles/mine");

  return (
    response.data?.data ??
    response.data?.articles ??
    response.data
  );
};

export const getMyReports = async () => {
  const response = await client.get("/reports/me");

  return (
    response.data?.data ??
    response.data?.reports ??
    response.data
  );
};

export const getVilles = async () => {
  const response = await client.get("/villes");

  return (
    response.data?.data ??
    response.data?.villes ??
    response.data
  );
};