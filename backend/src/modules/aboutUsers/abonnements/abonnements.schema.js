import { z } from "zod";

export const abonnementUserIdSchema = z.object({
  userId: z.string().uuid(),
});
