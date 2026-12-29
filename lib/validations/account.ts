import { z } from "zod";

/** Las mismas reglas que la app para nombres y apellidos. */
export const nameField = (required: string) =>
  z
    .string()
    .trim()
    .min(1, required)
    .min(2, "Debe tener al menos 2 caracteres")
    .max(50, "No puede pasar de 50 caracteres");

export const profileSchema = z.object({
  firstName: nameField("El nombre es requerido"),
  lastName: nameField("El apellido es requerido"),
});

export const storeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre de la tienda es requerido")
    .max(100, "El nombre no puede pasar de 100 caracteres"),
  domain: z
    .string()
    .min(1, "La dirección es requerida")
    .max(63, "La dirección no puede pasar de 63 caracteres")
    .regex(
      /^[a-z0-9]+(-+[a-z0-9]+)*$/,
      "Usa letras, números y guiones, sin guion al inicio ni al final",
    ),
});

export type ProfileValues = z.infer<typeof profileSchema>;
export type StoreValues = z.infer<typeof storeSchema>;
