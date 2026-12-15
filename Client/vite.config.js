import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";
// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const apiTarget = env.VITE_API_URL || "https://swapply.loucadaviot.fr";

  /*
   * En dev, le front appelle /api sur sa propre origine et Vite relaie
   * vers l'API : le cookie de session (SameSite=Lax) reste "même site".
   */
  const proxyOptions = {
    target: apiTarget,
    changeOrigin: true,
    secure: true,
    // Cookie posé pour localhost au lieu du domaine de l'API
    cookieDomainRewrite: "",
  };

  return {
    plugins: [react(), tailwindcss()],

    server: {
      proxy: {
        "/api": proxyOptions,
        "/socket.io": { ...proxyOptions, ws: true },
      },
    },

    build: {
      rolldownOptions: {
        output: {
          // Aucun console.* ni debugger dans le build de production
          minify: {
            compress: {
              dropConsole: true,
              dropDebugger: true,
            },
          },
        },
      },
    },
  };
});
