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
import { signIn, UnconfirmedAccountError } from "@/lib/api/auth";
import { useGoogleSignIn } from "@/lib/hooks/use-google-sign-in";
import { useAuthFlowStore } from "@/lib/stores/auth-flow-store";
import { useSessionStore } from "@/lib/stores/session-store";
import { focusFirstError } from "@/lib/utils/focus-first-error";
import { signInSchema } from "@/lib/validations/auth";

export function SignInForm() {
  const router = useRouter();
  const onSuccess = useSessionStore((state) => state.setSession);
  const { email, setEmail } = useAuthFlowStore();

  const passwordLogin = useMutation({
    mutationFn: signIn,
    onSuccess,
    onError: (error, values) => {
      if (!(error instanceof UnconfirmedAccountError)) return;
      setEmail(values.email);
      router.push("/verify-email");
    },
  });
  const googleLogin = useGoogleSignIn();
  // isSuccess mantiene el formulario bloqueado mientras se abre el panel.
  const busy = [passwordLogin, googleLogin].some(
    (login) => login.isPending || login.isSuccess,
  );

  const form = useForm({
    defaultValues: { email, password: "" },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: signInSchema },
    onSubmitInvalid: focusFirstError,
    onSubmit: ({ value }) => passwordLogin.mutate(signInSchema.parse(value)),
  });

  return (
    <>
      <AuthHeading title="¡Bienvenido de nuevo!">
        Inicia sesión para gestionar tu tienda.
      </AuthHeading>
      <AuthError error={passwordLogin.error ?? googleLogin.error} />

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
          <div className="space-y-3">
            <form.Field name="password">
              {(field) => <PasswordField field={field} />}
            </form.Field>
            <AuthLink
              href="/forgot-password"
              className="inline-block py-1 text-sm"
              onClick={() => setEmail(form.state.values.email.trim())}
            >
              ¿Olvidaste tu contraseña?
            </AuthLink>
          </div>
          <SubmitButton busy={busy}>
            {passwordLogin.isPending ? "Iniciando sesión…" : "Iniciar sesión"}
          </SubmitButton>
        </FieldGroup>
      </form>

      <GoogleButton
        disabled={busy}
        pending={googleLogin.isPending || googleLogin.isSuccess}
        onClick={() => googleLogin.mutate()}
      />
      <AuthFooter>
        ¿Aún no tienes cuenta? <AuthLink href="/sign-up">Crea una</AuthLink>
      </AuthFooter>
    </>
  );
}
