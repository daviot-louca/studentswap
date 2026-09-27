import { z } from "zod";

export const createReportSchema = z.object({
  body: z.object({
    Id_articles: z.string().uuid(),
    motif: z.string().min(3).max(1000).trim(),
  }),
});

export const createUserReportSchema = z.object({
  body: z.object({
    Id_user_signale: z.string().uuid(),
    motif: z.string().min(3).max(255).trim(),
    description: z.string().max(2000).trim().optional(),
  }),
});

export const reportIdSchema = z.object({
  id: z.string().uuid(),
});
