import { z } from "zod";

export const createTypeAnnonceSchema = z.object({
  body: z.object({
    nom: z
      .string()
      .min(2, "Le nom doit contenir au moins 2 caractères.")
      .max(100, "Le nom ne peut pas dépasser 100 caractères.")
      .trim(),

    description: z
      .string()
      .max(500, "La description ne peut pas dépasser 500 caractères.")
      .trim()
      .optional(),

    actif: z.boolean().optional(),
  }),
});

export const updateTypeAnnonceSchema = z.object({
  body: z
    .object({
      nom: z
        .string()
        .min(2, "Le nom doit contenir au moins 2 caractères.")
        .max(100, "Le nom ne peut pas dépasser 100 caractères.")
        .trim()
        .optional(),

      description: z
        .string()
        .max(
          500,
          "La description ne peut pas dépasser 500 caractères.",
        )
        .trim()
        .optional(),

      actif: z.boolean().optional(),
    })
    .refine(
      (data) => Object.keys(data).length > 0,
      {
        message:
          "Au moins un champ doit être fourni pour modifier le type d'annonce.",
      },
    ),
});

export const typeAnnonceIdSchema = z.object({
  params: z.object({
    id: z.string().uuid("L'identifiant du type d'annonce est invalide."),
  }),
});