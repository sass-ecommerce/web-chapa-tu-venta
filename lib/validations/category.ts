import { z } from "zod";

import { toSlug } from "@/lib/utils/category-tree";

/** `taken`: los nombres que ya existen en el mismo nivel. */
export const categorySchema = (taken: string[]) =>
  z.object({
    name: z
      .string()
      .trim()
      .min(1, "Escribe un nombre")
      .max(255, "El nombre es muy largo: máximo 255 caracteres")
      .refine((name) => !name || toSlug(name) !== "", {
        message: "Usa al menos una letra o un número",
      })
      .refine(
        (name) => !taken.some((other) => toSlug(other) === toSlug(name)),
        {
          message: "Ya tienes una categoría con ese nombre aquí",
        },
      ),
  });
