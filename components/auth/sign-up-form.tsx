"use client";

import { useRouter } from "next/navigation";
import { revalidateLogic, useForm } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";

import { AuthLink } from "@/components/auth/auth-link";
import {
  AuthError,
  AuthFooter,
  AuthHeading,
  GoogleButton,
} from "@/components/auth/auth-parts";
import { SubmitButton } from "@/components/auth/submit-button";
import { PasswordField } from "@/components/auth/password-field";
import { TextField } from "@/components/shared/text-field";
import { FieldGroup } from "@/components/ui/field";
import { signInWithGoogle, signUp } from "@/lib/api/auth";
import { useAuthFlowStore } from "@/lib/stores/auth-flow-store";
import { useSessionStore } from "@/lib/stores/session-store";
import { focusFirstError } from "@/lib/utils/focus-first-error";
import { signUpSchema } from "@/lib/validations/auth";

export function SignUpForm() {
  const router = useRouter();
  const setSession = useSessionStore((state) => state.setSession);
  const setEmail = useAuthFlowStore((state) => state.setEmail);

  const register = useMutation({
    mutationFn: signUp,
    onSuccess: (_, values) => {
      setEmail(values.email);
      router.push("/verify-email");
    },
  });
  const googleLogin = useMutation({
    mutationFn: signInWithGoogle,
    onSuccess: setSession,
  });
  const busy = [register, googleLogin].some(
    (mutation) => mutation.isPending || mutation.isSuccess,
  );

  const form = useForm({
    defaultValues: { firstName: "", lastName: "", email: "", password: "" },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: signUpSchema },
    onSubmitInvalid: focusFirstError,
    onSubmit: ({ value }) => register.mutate(signUpSchema.parse(value)),
  });

  return (
    <>
      <AuthHeading title="Crea tu cuenta">
        En unos minutos tendrás tu tienda en línea.
      </AuthHeading>
      <AuthError error={register.error ?? googleLogin.error} />

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void form.handleSubmit();
        }}
      >
        <FieldGroup>
          <div className="grid items-start gap-5 sm:grid-cols-2 sm:gap-3">
            <form.Field name="firstName">
              {(field) => (
                <TextField
                  field={field}
                  label="Nombre"
                  autoComplete="given-name"
                />
              )}
            </form.Field>
            <form.Field name="lastName">
              {(field) => (
                <TextField
                  field={field}
                  label="Apellido"
                  autoComplete="family-name"
                />
              )}
            </form.Field>
          </div>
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
          <form.Field name="password">
            {(field) => <PasswordField field={field} isNew />}
          </form.Field>
          <SubmitButton busy={busy}>
            {register.isPending ? "Creando cuenta…" : "Crear cuenta"}
          </SubmitButton>
        </FieldGroup>
      </form>

      <GoogleButton
        disabled={busy}
        pending={googleLogin.isPending}
        onClick={() => googleLogin.mutate()}
      />
      <AuthFooter>
        ¿Ya tienes cuenta? <AuthLink href="/sign-in">Inicia sesión</AuthLink>
      </AuthFooter>
    </>
  );
}
