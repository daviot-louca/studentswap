import { z } from "zod";

export const pushSubscriptionSchema = z.object({
  endpoint: z
    .string()
    .trim()
    .url("Endpoint push invalide."),

  keys: z.object({
    p256dh: z
      .string()
      .trim()
      .min(1, "Clé p256dh manquante."),

    auth: z
      .string()
      .trim()
      .min(1, "Clé auth manquante."),
  }),
});

export const deletePushSubscriptionSchema = z.object({
  endpoint: z
    .string()
    .trim()
    .url("Endpoint push invalide."),
});

export const pushSubscriptionIdSchema = z.object({
  id: z
    .string()
    .uuid("Identifiant d'abonnement push invalide."),
});