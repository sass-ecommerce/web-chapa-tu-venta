import { z } from "zod";

import {
  isDuplicate,
  isIncomplete,
  parsePrice,
  type AttributeRow,
  type ProductFormPhoto,
} from "@/lib/utils/product-form";

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre es muy largo: máximo 255 caracteres"),
  categoryId: z.string().min(1, "Selecciona una categoría"),
  description: z.string(),
  price: z.string().superRefine((text, ctx) => {
    const price = parsePrice(text);
    if (price > 0) return;
    ctx.addIssue({
      code: "custom",
      message:
        text.trim() === ""
          ? "Ingresa el precio"
          : price === 0
            ? "El precio debe ser mayor a 0"
            : "Escribe un monto como 45.90",
    });
  }),
  photos: z.array(z.custom<ProductFormPhoto>()),
  attributes: z
    .array(z.custom<AttributeRow>())
    .refine(
      (rows) =>
        !rows.some((row) => isIncomplete(row) || isDuplicate(row, rows)),
      "Revisa los atributos",
    ),
  isActive: z.boolean(),
});
