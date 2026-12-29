"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { revalidateLogic, useForm } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { AuthError, AuthHeading } from "@/components/auth/auth-parts";
import { SubmitButton } from "@/components/auth/submit-button";
import { CodeField } from "@/components/auth/code-field";
import { PasswordField } from "@/components/auth/password-field";
import { BackLink } from "@/components/shared/back-link";
import { TextField } from "@/components/shared/text-field";
import { FieldGroup } from "@/components/ui/field";
import { requestPasswordReset, resetPassword, signIn } from "@/lib/api/auth";
import { useAuthFlowStore } from "@/lib/stores/auth-flow-store";
import { useSessionStore } from "@/lib/stores/session-store";
import type { Session } from "@/lib/types/session";
import { focusFirstError } from "@/lib/utils/focus-first-error";
import {
  resetPasswordSchema,
  type ResetPasswordValues,
} from "@/lib/validations/auth";

/** Entra directo, como la app; null si solo falló el inicio de sesión. */
const resetAndSignIn = async (
  values: ResetPasswordValues,
): Promise<Session | null> => {
  await resetPassword(values);
  return signIn(values).catch(() => null);
};

export function ResetPasswordForm() {
  const router = useRouter();
  const setSession = useSessionStore((state) => state.setSession);
  const [knownEmail] = useState(() => useAuthFlowStore.getState().email);
  const reset = useMutation({
    mutationFn: resetAndSignIn,
    onSuccess: (session) => {
      toast.success("Tu contraseña se cambió.");
      if (session) setSession(session);
      else router.replace("/sign-in");
    },
  });

  const form = useForm({
    defaultValues: { email: knownEmail, code: "", password: "" },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: resetPasswordSchema },
    onSubmitInvalid: focusFirstError,
    onSubmit: ({ value }) => reset.mutate(resetPasswordSchema.parse(value)),
  });

  return (
    <>
      <BackLink href="/forgot-password">Cambiar correo</BackLink>
      <AuthHeading title="Crea una contraseña nueva">
        Si {knownEmail ? "" : "tu correo "}
        {knownEmail && (
          <strong className="text-foreground font-semibold break-words">
            {knownEmail}
          </strong>
        )}{" "}
        tiene una cuenta, te llegó un código.
      </AuthHeading>
      <AuthError error={reset.error} />

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void form.handleSubmit();
        }}
      >
        <FieldGroup>
          {!knownEmail && (
            <form.Field name="email">
              {(field) => (
                <TextField
                  field={field}
                  label="Correo electrónico"
                  type="email"
                  autoComplete="email"
                />
              )}
            </form.Field>
          )}
          <form.Field name="code">
            {(field) => (
              <CodeField
                field={field}
                resend={() =>
                  requestPasswordReset(form.state.values.email.trim())
                }
              />
            )}
          </form.Field>
          <form.Field name="password">
            {(field) => (
              <PasswordField field={field} label="Contraseña nueva" isNew />
            )}
          </form.Field>
          <SubmitButton busy={reset.isPending || reset.isSuccess}>
            {reset.isPending ? "Guardando…" : "Cambiar contraseña y entrar"}
          </SubmitButton>
        </FieldGroup>
      </form>
    </>
  );
}
