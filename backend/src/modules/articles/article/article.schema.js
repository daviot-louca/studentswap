import { z } from "zod";

const souhaitsEchangeSchema = z
  .string()
  .max(
    2000,
    "Les souhaits d'échange ne peuvent pas dépasser 2000 caractères.",
  )
  .trim()
  .optional();

const validateSouhaitsEchange = (data, context) => {
  if (data.souhaitsEchange === undefined) {
    return;
  }

  const souhaits = data.souhaitsEchange
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  if (souhaits.length > 20) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["souhaitsEchange"],
      message:
        "Vous pouvez indiquer au maximum 20 possibilités d'échange.",
    });
  }

  if (souhaits.some((item) => item.length > 200)) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["souhaitsEchange"],
      message:
        "Chaque possibilité d'échange ne peut pas dépasser 200 caractères.",
    });
  }
};

// Création d'un article
export const createArticleSchema = z.object({
  body: z
    .object({
      titre: z
        .string()
        .min(
          2,
          "Le titre doit contenir au moins 2 caractères.",
        )
        .max(
          150,
          "Le titre ne peut pas dépasser 150 caractères.",
        )
        .trim(),

      description: z
        .string()
        .min(
          5,
          "La description doit contenir au moins 5 caractères.",
        )
        .max(
          2000,
          "La description ne peut pas dépasser 2000 caractères.",
        )
        .trim(),

      prix: z
        .number()
        .min(
          0,
          "Le prix ne peut pas être négatif.",
        )
        .optional(),

      Id_subCategories: z
        .string()
        .uuid(
          "L'identifiant de la sous-catégorie est invalide.",
        )
        .optional(),

      Id_etatArticle: z
        .string()
        .uuid(
          "L'identifiant de l'état de l'article est invalide.",
        ),

      Id_typeAnnonce: z
        .string()
        .uuid(
          "L'identifiant du type d'annonce est invalide.",
        ),

      souhaitsEchange: souhaitsEchangeSchema,
    })
    .superRefine(validateSouhaitsEchange),
});

// Modification d'un article
export const updateArticleSchema = z.object({
  body: z
    .object({
      titre: z
        .string()
        .min(
          2,
          "Le titre doit contenir au moins 2 caractères.",
        )
        .max(
          150,
          "Le titre ne peut pas dépasser 150 caractères.",
        )
        .trim()
        .optional(),

      description: z
        .string()
        .min(
          5,
          "La description doit contenir au moins 5 caractères.",
        )
        .max(
          2000,
          "La description ne peut pas dépasser 2000 caractères.",
        )
        .trim()
        .optional(),

      prix: z
        .number()
        .min(
          0,
          "Le prix ne peut pas être négatif.",
        )
        .optional(),

      Id_subCategories: z
        .string()
        .uuid(
          "L'identifiant de la sous-catégorie est invalide.",
        )
        .optional(),

      Id_etatArticle: z
        .string()
        .uuid(
          "L'identifiant de l'état de l'article est invalide.",
        )
        .optional(),

      Id_typeAnnonce: z
        .string()
        .uuid(
          "L'identifiant du type d'annonce est invalide.",
        )
        .optional(),

      souhaitsEchange: souhaitsEchangeSchema,
    })
    .refine(
      (data) => Object.keys(data).length > 0,
      {
        message:
          "Au moins un champ doit être renseigné.",
      },
    )
    .superRefine(validateSouhaitsEchange),

  params: z.object({
    id: z.string().uuid(),
  }),
});