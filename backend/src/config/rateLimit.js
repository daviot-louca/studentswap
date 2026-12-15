/*
 * Les compteurs de rate limiting sont en mémoire, donc propres à chaque
 * instance. En cluster PM2, les requêtes sont réparties à tour de rôle :
 * chaque instance applique sa part du quota pour garder le total voulu.
 * API_INSTANCES est défini dans ecosystem.config.cjs.
 */
const instances = Math.max(Number(process.env.API_INSTANCES) || 1, 1);

export const perInstance = (max) => Math.max(Math.ceil(max / instances), 1);
