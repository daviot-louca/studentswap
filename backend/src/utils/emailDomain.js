import { Resolver } from "node:dns/promises";

const MISSING_CODES = new Set(["ENOTFOUND", "ENODATA"]);

// Domaine qui reçoit toujours des emails : sert à vérifier que le DNS répond
const CONTROL_DOMAIN = "gmail.com";

const createResolver = () => new Resolver({ timeout: 2000, tries: 2 });

/*
 * Un DNS filtré ou mal réglé peut répondre « inexistant » pour tout.
 * Sans réponse pour le domaine témoin, on ne peut rien conclure.
 */
const isDnsReliable = async (resolver) => {
  try {
    return (await resolver.resolveMx(CONTROL_DOMAIN)).length > 0;
  } catch {
    return false;
  }
};

/*
 * Vrai si le domaine de l'adresse peut recevoir des emails.
 * Le domaine est refusé seulement si le DNS répond clairement qu'il n'existe
 * pas (ou qu'il refuse les emails). Une panne ou une lenteur du DNS ne bloque
 * jamais une inscription : l'email de confirmation reste la vraie preuve.
 */
export const canReceiveEmail = async (email, resolver = createResolver()) => {
  const domain = String(email).split("@").pop().trim().toLowerCase();

  if (!domain.includes(".")) {
    return false;
  }

  try {
    const records = await resolver.resolveMx(domain);

    // « MX nul » (RFC 7505) : le domaine déclare ne recevoir aucun email
    if (records.length > 0) {
      return records.some((record) => record.exchange && record.exchange !== ".");
    }
  } catch (error) {
    if (!MISSING_CODES.has(error?.code)) {
      return true;
    }
  }

  // Sans MX, les emails sont remis à l'adresse IP du domaine
  const results = await Promise.allSettled([
    resolver.resolve4(domain),
    resolver.resolve6(domain),
  ]);

  const mayReceive = results.some((result) =>
    result.status === "fulfilled"
      ? result.value.length > 0
      : !MISSING_CODES.has(result.reason?.code),
  );

  return mayReceive || !(await isDnsReliable(resolver));
};

export const assertEmailDomain = async (email) => {
  // Les tests utilisent des adresses en .test, sans domaine réel
  if (process.env.NODE_ENV === "test" || (await canReceiveEmail(email))) {
    return;
  }

  const error = new Error(
    "Cette adresse email n'existe pas. Vérifie la partie après le @.",
  );
  error.statusCode = 400;
  throw error;
};
