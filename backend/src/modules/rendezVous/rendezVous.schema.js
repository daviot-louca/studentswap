import { z } from "zod";

const idParams = z.object({
  id: z.string().uuid(),
});

export const rendezVousIdSchema = z.object({
  params: idParams,
});

const timeSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Heure invalide (HH:MM)");

// Le vendeur saisit l'adresse, le jour et l'heure de la remise
export const createRendezVousSchema = z.object({
  body: z
    .object({
      Id_propositions_troc: z.string().uuid(),

      adresse: z
        .string()
        .trim()
        .min(5, "Indique une adresse précise")
        .max(300, "Adresse trop longue"),

      // Jour du rendez-vous, heure de Paris
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide"),

      debut: timeSchema,
      fin: timeSchema,
    })
    .refine((body) => body.debut < body.fin, {
      message: "L'heure de fin doit suivre l'heure de début",
      path: ["fin"],
    }),
});

const creneauSchema = z
  .object({
    jour: z.number().int().min(1).max(7),
    debut: timeSchema,
    fin: timeSchema,
  })
  .refine((creneau) => creneau.debut < creneau.fin, {
    message: "L'heure de fin doit suivre l'heure de début",
  });

const pointSwapBody = z.object({
  nom: z.string().trim().min(2).max(150),

  lieu: z.string().trim().min(2).max(1000),

  Id_villes: z.string().uuid().nullable().optional(),

  creneaux: z.array(creneauSchema).min(1, "Ajoute au moins un créneau").max(50),

  actif: z.boolean().optional(),
});

export const createPointSwapSchema = z.object({
  body: pointSwapBody,
});

export const updatePointSwapSchema = z.object({
  params: idParams,
  body: pointSwapBody.partial(),
});
