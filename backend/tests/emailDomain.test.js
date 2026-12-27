import { describe, expect, it } from "vitest";

import { canReceiveEmail } from "../src/utils/emailDomain.js";

const fail = (code) => async () => {
  throw Object.assign(new Error(code), { code });
};

const resolver = (overrides) => ({
  resolveMx: fail("ENODATA"),
  resolve4: fail("ENODATA"),
  resolve6: fail("ENODATA"),
  ...overrides,
});

describe("canReceiveEmail", () => {
  it("accepte un domaine avec un serveur mail", async () => {
    const dns = resolver({ resolveMx: async () => [{ exchange: "mx.exemple.fr", priority: 10 }] });
    expect(await canReceiveEmail("a@exemple.fr", dns)).toBe(true);
  });

  it("accepte un domaine sans MX mais avec une adresse IP", async () => {
    const dns = resolver({ resolve4: async () => ["192.0.2.1"] });
    expect(await canReceiveEmail("a@exemple.fr", dns)).toBe(true);
  });

  it("refuse un domaine inexistant", async () => {
    const dns = resolver({
      resolveMx: async (domain) =>
        domain === "gmail.com"
          ? [{ exchange: "mx.gmail.com", priority: 5 }]
          : fail("ENOTFOUND")(),
      resolve4: fail("ENOTFOUND"),
      resolve6: fail("ENOTFOUND"),
    });
    expect(await canReceiveEmail("a@gmial.invalid", dns)).toBe(false);
  });

  it("refuse un domaine qui déclare ne pas recevoir d'emails", async () => {
    const dns = resolver({ resolveMx: async () => [{ exchange: "", priority: 0 }] });
    expect(await canReceiveEmail("a@exemple.fr", dns)).toBe(false);
  });

  it("ne bloque pas si le DNS répond « inexistant » pour tout", async () => {
    const dns = resolver({
      resolveMx: fail("ENOTFOUND"),
      resolve4: fail("ENOTFOUND"),
      resolve6: fail("ENOTFOUND"),
    });
    expect(await canReceiveEmail("a@exemple.fr", dns)).toBe(true);
  });

  it("ne bloque pas si le DNS est en panne", async () => {
    expect(await canReceiveEmail("a@exemple.fr", resolver({ resolveMx: fail("ETIMEOUT") }))).toBe(true);
    expect(await canReceiveEmail("a@exemple.fr", resolver({ resolve4: fail("ESERVFAIL") }))).toBe(true);
  });
});
