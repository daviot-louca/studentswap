import client from "../../../shared/lib/api";

export async function register(userData) {
  try {
    const { data } = await client.post("/auth/register", userData);

    return data;
  } catch (error) {
    console.error(
      "Erreur inscription API :",
      error?.response?.data || error?.message || error,
    );

    throw error;
  }
}

export async function login(credentials) {
  try {
    const { data } = await client.post("/auth/login", credentials);

    if (
      !data?.success ||
      typeof data?.token !== "string" ||
      !data.token.trim()
    ) {
      throw new Error("Réponse d'authentification invalide.");
    }

    return data;
  } catch (error) {
    console.error(
      "Erreur login API :",
      error?.response?.data || error?.message || error,
    );

    throw error;
  }
}
