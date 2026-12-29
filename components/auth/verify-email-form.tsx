"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { revalidateLogic, useForm } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { AuthLink } from "@/components/auth/auth-link";
import {
  AuthError,
  AuthFooter,
  AuthHeading,
} from "@/components/auth/auth-parts";
import { SubmitButton } from "@/components/auth/submit-button";
import { CodeField } from "@/components/auth/code-field";
import { TextField } from "@/components/shared/text-field";
import { FieldGroup } from "@/components/ui/field";
import { confirmSignUp, resendCode } from "@/lib/api/auth";
import { useAuthFlowStore } from "@/lib/stores/auth-flow-store";
import { focusFirstError } from "@/lib/utils/focus-first-error";
import { verifyEmailSchema } from "@/lib/validations/auth";

export function VerifyEmailForm() {
  const router = useRouter();
  const setEmail = useAuthFlowStore((state) => state.setEmail);
  // Si recargó la página, el correo se perdió y hay que pedirlo.
  const [knownEmail] = useState(() => useAuthFlowStore.getState().email);
  const confirm = useMutation({
    mutationFn: confirmSignUp,
    onSuccess: (_, values) => {
      setEmail(values.email);
      toast.success("Correo verificado. Ya puedes iniciar sesión.");
      router.replace("/sign-in");
    },
  });

  const form = useForm({
    defaultValues: { email: knownEmail, code: "" },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: verifyEmailSchema },
    onSubmitInvalid: focusFirstError,
    onSubmit: ({ value }) => confirm.mutate(verifyEmailSchema.parse(value)),
  });

  return (
    <>
      <AuthHeading title="Verifica tu correo">
        Escribe el código que enviamos a{" "}
        <strong className="text-foreground font-semibold break-words">
          {knownEmail || "tu correo"}
        </strong>
        .
      </AuthHeading>
      <AuthError error={confirm.error} />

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
                resend={() => resendCode(form.state.values.email.trim())}
              />
            )}
          </form.Field>
          <SubmitButton busy={confirm.isPending || confirm.isSuccess}>
            {confirm.isPending ? "Verificando…" : "Verificar correo"}
          </SubmitButton>
        </FieldGroup>
      </form>

      <AuthFooter>
        ¿No es tu correo?{" "}
        <AuthLink href="/sign-up">Regístrate otra vez</AuthLink>
      </AuthFooter>
    </>
  );
}
