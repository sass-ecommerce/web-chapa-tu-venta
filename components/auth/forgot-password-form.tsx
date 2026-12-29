"use client";

import { useRouter } from "next/navigation";
import { revalidateLogic, useForm } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";

import { AuthError, AuthHeading } from "@/components/auth/auth-parts";
import { SubmitButton } from "@/components/auth/submit-button";
import { BackLink } from "@/components/shared/back-link";
import { TextField } from "@/components/shared/text-field";
import { FieldGroup } from "@/components/ui/field";
import { requestPasswordReset } from "@/lib/api/auth";
import { useAuthFlowStore } from "@/lib/stores/auth-flow-store";
import { focusFirstError } from "@/lib/utils/focus-first-error";
import { forgotPasswordSchema } from "@/lib/validations/auth";

export function ForgotPasswordForm() {
  const router = useRouter();
  const { email, setEmail } = useAuthFlowStore();
  const request = useMutation({
    mutationFn: requestPasswordReset,
    onSuccess: (_, requested) => {
      setEmail(requested);
      router.push("/reset-password");
    },
  });

  const form = useForm({
    defaultValues: { email },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: forgotPasswordSchema },
    onSubmitInvalid: focusFirstError,
    onSubmit: ({ value }) => request.mutate(value.email.trim()),
  });

  return (
    <>
      <BackLink href="/sign-in">Iniciar sesión</BackLink>
      <AuthHeading title="¿Olvidaste tu contraseña?">
        Te enviaremos un código para crear una nueva.
      </AuthHeading>
      <AuthError error={request.error} />

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void form.handleSubmit();
        }}
      >
        <FieldGroup>
          <form.Field name="email">
            {(field) => (
              <TextField
                field={field}
                label="Correo electrónico"
                type="email"
                autoComplete="email"
                placeholder="correo@ejemplo.com"
              />
            )}
          </form.Field>
          <SubmitButton busy={request.isPending || request.isSuccess}>
            {request.isPending ? "Enviando…" : "Enviar código"}
          </SubmitButton>
        </FieldGroup>
      </form>
    </>
  );
}
