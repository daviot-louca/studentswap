import { describe, it, expect } from "vitest";
import request from "supertest";
import { getAuthToken } from "./authToken.js";
import app from "../src/app.js";

const login = async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({
      email: "louca@studentswap.test",
      password: "StudentSwap123!",
    });

  return getAuthToken(response);
};

describe("ROLES", () => {
  it("doit refuser l'accès sans authentification", async () => {
    const response = await request(app)
      .get("/api/admin/roles");

    expect(response.status).toBe(401);
  });

  // Les rôles sont réservés aux administrateurs
  it("doit refuser l'accès à un utilisateur sans rôle admin", async () => {
    const token = await login();

    const response = await request(app)
      .get("/api/admin/roles")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(403);
    expect(response.body.success).toBe(false);
  });
});