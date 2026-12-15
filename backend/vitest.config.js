import { defineConfig } from "vitest/config";

/*
 * Les tests tournent sur une base séparée (studentswap_test) :
 * ils créent, modifient et suppriment des données.
 * Préparer la base : npm run test:db:setup
 */
export default defineConfig({
  test: {
    env: {
      NODE_ENV: "test",
      DB_NAME: process.env.DB_TEST_NAME || "studentswap_test",
    },
    setupFiles: ["./tests/setup.js"],
  },
});
