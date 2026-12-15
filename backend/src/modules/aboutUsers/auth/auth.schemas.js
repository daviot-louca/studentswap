import { z } from "zod";

const passwordSchema = z
  .string()
  .min(8, "Le mot de passe doit contenir au moins 8 caractères")
  .max(72, "Le mot de passe ne peut pas dépasser 72 caractères");

export const registerSchema = z.object({
  body: z.object({
    prenom: z
      .string()
      .min(2, "Le prénom doit contenir au moins 2 caractères")
      .max(100, "Le prénom ne peut pas dépasser 100 caractères")
      .trim(),

    nom: z
      .string()
      .min(2, "Le nom doit contenir au moins 2 caractères")
      .max(100, "Le nom ne peut pas dépasser 100 caractères")
      .trim(),

    pseudo: z
      .string()
      .min(3, "Le pseudo doit contenir au moins 3 caractères")
      .max(50, "Le pseudo ne peut pas dépasser 50 caractères")
      .trim()
      .regex(
        /^[a-zA-Z0-9_.-]+$/,
        "Le pseudo ne peut contenir que des lettres, chiffres, _, . et -",
      ),

    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("L'adresse email est invalide")
      .max(255, "L'email ne peut pas dépasser 255 caractères"),

    password: passwordSchema,

    Id_villes: z.string().uuid("L'identifiant de la ville est invalide"),

    termsAccepted: z.literal(true, {
      error: "Les conditions d'utilisation doivent être acceptées",
    }),

    privacyAccepted: z.literal(true, {
      error: "La politique de confidentialité doit être acceptée",
    }),

    ageConfirmed: z.literal(true, {
      error: "Swapply est réservé aux personnes âgées d'au moins 15 ans",
    }),

    // Consentement facultatif, jamais pré-coché
    newsletterOptin: z.boolean().optional().default(false),
  }),

  query: z.object({}).optional(),

  params: z.object({}).optional(),
});

export const loginSchema = z.object({
  body: z.object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("L'adresse email est invalide")
      .max(255, "L'email ne peut pas dépasser 255 caractères"),

    password: z
      .string()
      .min(1, "Le mot de passe est obligatoire")
      .max(72, "Le mot de passe est invalide"),
  }),

  query: z.object({}).optional(),

  params: z.object({}).optional(),
});

export const modifierMotDePasseSchema = z.object({
  body: z.object({
    oldPassword: z
      .string()
      .min(1, "L'ancien mot de passe est obligatoire")
      .max(72, "L'ancien mot de passe est invalide"),

    newPassword: passwordSchema,
  }),

  query: z.object({}).optional(),

  params: z.object({}).optional(),
});


export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("L'adresse email est invalide")
      .max(255, "L'email ne peut pas dépasser 255 caractères"),
  }),

  query: z.object({}).optional(),

  params: z.object({}).optional(),
});

export const resetPasswordSchema = z.object({
  body: z.object({
    token: z.string().min(1, "Lien invalide").max(2000, "Lien invalide"),

    newPassword: passwordSchema,
  }),

  query: z.object({}).optional(),

  params: z.object({}).optional(),
});

export const verifyEmailSchema = z.object({
  body: z.object({
    token: z.string().min(1, "Lien invalide").max(2000, "Lien invalide"),
  }),

  query: z.object({}).optional(),

  params: z.object({}).optional(),
});

// Même forme que le mot de passe oublié : une adresse email
export const resendVerificationSchema = forgotPasswordSchema;
