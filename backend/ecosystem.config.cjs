/*
 * Configuration PM2 de l'API StudentSwap.
 *
 * Mode cluster : 4 instances (le serveur a 12 cœurs, partagés avec
 * d'autres applis). Node n'utilise qu'un cœur par processus.
 * Test de charge : ~200 req/s par instance sur la liste des articles,
 * soit ~800 req/s au total, assez pour 500 utilisateurs simultanés.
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
      instances: 4,
      autorestart: true,
      // Sécurité si une instance fuit en mémoire. Sous charge, une
      // instance monte vers 470 Mo : 400M la faisait redémarrer.
      max_memory_restart: "600M",
      env: {
        // Doit correspondre à "instances" : sert à répartir les quotas de
        // rate limiting entre les instances (src/config/rateLimit.js)
        API_INSTANCES: 4,
      },
    },
  ],
};
