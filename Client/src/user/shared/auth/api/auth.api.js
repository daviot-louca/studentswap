import client from "../../../shared/lib/api";

export async function register(userData) {
  try {
    const { data } = await client.post(
      "/auth/register",
      userData,
    );

    return data;
  } catch (error) {
    console.error(
      "Erreur inscription API :",
      error?.response?.data ||
        error?.message ||
        error,
    );

    throw error;
  }
}

export async function login(credentials) {
  try {
    const { data } = await client.post(
      "/auth/login",
      credentials,
    );

    if (!data?.success) {
      throw new Error(
        data?.message ||
          data?.error ||
          "Échec de l'authentification.",
      );
    }

    if (!data?.user) {
      throw new Error(
        "Le serveur n'a pas renvoyé le profil de l'utilisateur.",
      );
    }

    // Le jeton est dans le cookie HttpOnly posé par le serveur
    return {
      ...data,
      user: data.user,
    };
  } catch (error) {
    console.error(
      "Erreur login API :",
      error?.response?.data ||
        error?.message ||
        error,
    );

    throw error;
  }
}

export async function forgotPassword(email) {
  const { data } = await client.post(
    "/auth/forgot-password",
    { email },
  );

  return data;
}

export async function resetPassword(token, newPassword) {
  const { data } = await client.post(
    "/auth/reset-password",
    { token, newPassword },
  );

  return data;
}

export async function verifyEmail(token) {
  const { data } = await client.post(
    "/auth/verify-email",
    { token },
  );

  return data;
}

export async function resendVerification(email) {
  const { data } = await client.post(
    "/auth/resend-verification",
    { email },
  );

  return data;
}
