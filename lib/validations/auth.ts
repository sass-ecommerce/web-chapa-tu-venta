import { z } from "zod";

import { nameField } from "@/lib/validations/account";

const email = z
  .string()
  .trim()
  .min(1, "El correo es requerido")
  .pipe(z.email("Ingresa un correo válido"));

const code = z
  .string()
  .trim()
  .regex(/^\d{6}$/, "El código tiene 6 números");

/** Lo que exige Cognito (modules/cognito de ctv-infraestructura-aws). */
export const PASSWORD_RULES = [
  { label: "8 caracteres", test: (value: string) => value.length >= 8 },
  { label: "Una mayúscula", test: (value: string) => /[A-Z]/.test(value) },
  { label: "Una minúscula", test: (value: string) => /[a-z]/.test(value) },
  { label: "Un número", test: (value: string) => /\d/.test(value) },
];

const newPassword = z
  .string()
  .min(1, "La contraseña es requerida")
  .refine(
    (value) => PASSWORD_RULES.every(({ test }) => test(value)),
    "A la contraseña le falta algo de la lista",
  );

/** Las mismas reglas que el login de la app. */
export const signInSchema = z.object({
  email,
  password: z
    .string()
    .min(1, "La contraseña es requerida")
    .min(6, "Debe tener al menos 6 caracteres"),
});

export const signUpSchema = z.object({
  firstName: nameField("El nombre es requerido"),
  lastName: nameField("El apellido es requerido"),
  email,
  password: newPassword,
});

export const verifyEmailSchema = z.object({ email, code });
export const forgotPasswordSchema = z.object({ email });
export const resetPasswordSchema = z.object({
  email,
  code,
  password: newPassword,
});

export type SignInValues = z.infer<typeof signInSchema>;
export type SignUpValues = z.infer<typeof signUpSchema>;
export type VerifyEmailValues = z.infer<typeof verifyEmailSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
