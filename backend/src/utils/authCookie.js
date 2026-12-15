import jwt from "jsonwebtoken";

/*
 * Le JWT de session vit dans un cookie HttpOnly : le JavaScript de la
 * page ne peut pas le lire, une faille XSS ne permet donc pas de le voler.
 * SameSite=Lax : le cookie n'est pas envoyé par les requêtes venant
 * d'autres sites (fetch, formulaires POST).
 */
export const AUTH_COOKIE = "swapply_token";

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: "lax",
  path: "/",
};

export const setAuthCookie = (res, token) => {
  const decoded = jwt.decode(token);
  const maxAge = decoded?.exp ? decoded.exp * 1000 - Date.now() : undefined;

  res.cookie(AUTH_COOKIE, token, { ...COOKIE_OPTIONS, maxAge });
};

export const clearAuthCookie = (res) => {
  res.clearCookie(AUTH_COOKIE, COOKIE_OPTIONS);
};

/*
 * Lit le cookie dans un en-tête Cookie brut (handshake Socket.IO,
 * où cookie-parser n'est pas passé).
 */
export const readCookieHeader = (cookieHeader, name = AUTH_COOKIE) => {
  if (typeof cookieHeader !== "string") {
    return null;
  }

  for (const part of cookieHeader.split(";")) {
    const index = part.indexOf("=");

    if (index > 0 && part.slice(0, index).trim() === name) {
      try {
        return decodeURIComponent(part.slice(index + 1).trim()) || null;
      } catch {
        return null;
      }
    }
  }

  return null;
};

/*
 * Jeton de la requête : cookie en priorité, puis en-tête
 * Authorization: Bearer (tests, outils comme Swagger).
 */
export const getRequestToken = (req) => {
  const cookieToken = req.cookies?.[AUTH_COOKIE];

  if (typeof cookieToken === "string" && cookieToken.trim()) {
    return cookieToken.trim();
  }

  const [scheme, token] = (req.headers?.authorization || "").trim().split(/\s+/);

  if (scheme?.toLowerCase() === "bearer" && token?.trim()) {
    return token.trim();
  }

  return null;
};
