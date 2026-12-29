import { z } from "zod";

export const collectionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Escribe un nombre")
    .max(255, "El nombre es muy largo: máximo 255 caracteres"),
});
