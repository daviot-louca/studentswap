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

describe("PROPOSITIONS TROC", () => {
  it("doit refuser la liste sans authentification", async () => {
    const response = await request(app)
      .get("/api/propositions");

    expect(response.status).toBe(401);
  });

  it("doit récupérer ses propositions", async () => {
    const token = await login();

    const response = await request(app)
      .get("/api/propositions")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it("doit refuser une création sans authentification", async () => {
    const response = await request(app)
      .post("/api/propositions")
      .send({});

    expect(response.status).toBe(401);
  });

  it("doit refuser des données invalides", async () => {
    const token = await login();

    const response = await request(app)
      .post("/api/propositions")
      .set("Authorization", `Bearer ${token}`)
      .send({});

    expect(response.status).toBe(400);
  });
});