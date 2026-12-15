/*
 * Configuration PM2 de l'API StudentSwap.
 *
 * Mode cluster : une instance par CPU (2 sur le serveur actuel).
 * Node n'utilise qu'un cœur par processus, le cluster double donc la capacité.
 *
 * Démarrer / recharger : pm2 startOrReload ecosystem.config.cjs && pm2 save
 */
module.exports = {
  apps: [
    {
      name: "studentswap-api",
      script: "src/server.js",
      cwd: __dirname,
      exec_mode: "cluster",
      instances: 2,
      autorestart: true,
      // Sécurité si une instance fuit en mémoire (serveur à 3 Go partagés)
      max_memory_restart: "400M",
      env: {
        // Doit correspondre à "instances" : sert à répartir les quotas de
        // rate limiting entre les instances (src/config/rateLimit.js)
        API_INSTANCES: 2,
      },
    },
  ],
};
