import "@/lib/config/amplify-client";

import * as cognito from "aws-amplify/auth";

import { loadSession } from "@/lib/api/session";
import type { Session } from "@/lib/types/session";
import { toAuthError } from "@/lib/utils/auth-errors";
import type {
  ResetPasswordValues,
  SignInValues,
  SignUpValues,
  VerifyEmailValues,
} from "@/lib/validations/auth";

/** La cuenta existe, pero falta escribir el código que llegó al correo. */
export class UnconfirmedAccountError extends Error {
  constructor() {
    super("Tu cuenta aún no está confirmada. Revisa tu correo.");
  }
}

const ALREADY_CONFIRMED = "Esta cuenta ya está confirmada. Inicia sesión.";

export async function signIn({
  email,
  password,
}: SignInValues): Promise<Session> {
  const step = await cognito
    .signIn({ username: email, password })
    .then(({ nextStep }) => nextStep.signInStep)
    .catch((error: Error) => {
      // Ya entró desde otra pestaña.
      if (error.name === "UserAlreadyAuthenticatedException") return "DONE";
      throw toAuthError(error);
    });

  if (step === "CONFIRM_SIGN_UP") throw new UnconfirmedAccountError();
  if (step === "RESET_PASSWORD") {
    throw toAuthError({ name: "PasswordResetRequiredException" });
  }
  if (step !== "DONE") throw toAuthError(null);

  try {
    const session = await loadSession();
    if (session) return session;
  } catch (error) {
    // Sin los datos de la cuenta no se puede abrir el panel: que vuelva a entrar.
    await signOut();
    throw error;
  }
  throw toAuthError(null);
}

/** Sale hacia Google; al volver, /auth/callback termina el inicio de sesión. */
export const signInWithGoogle = (): Promise<void> =>
  cognito.signInWithRedirect({ provider: "Google" }).catch((error) => {
    throw toAuthError(error);
  });

/** Cierra solo esta sesión: la app sigue abierta. */
export const signOut = (): Promise<void> =>
  cognito.signOut().catch(() => undefined);

export async function signUp({
  email,
  password,
  firstName,
  lastName,
}: SignUpValues): Promise<void> {
  await cognito
    .signUp({
      username: email,
      password,
      options: {
        userAttributes: {
          email,
          given_name: firstName,
          family_name: lastName,
          name: `${firstName} ${lastName}`,
        },
      },
    })
    .catch((error) => {
      throw toAuthError(error);
    });
}

export async function confirmSignUp({
  email,
  code,
}: VerifyEmailValues): Promise<void> {
  await cognito
    .confirmSignUp({ username: email, confirmationCode: code })
    .catch((error) => {
      throw toAuthError(error, { NotAuthorizedException: ALREADY_CONFIRMED });
    });
}

export async function resendCode(email: string): Promise<void> {
  if (!email) throw new Error("Escribe tu correo.");
  await cognito.resendSignUpCode({ username: email }).catch((error) => {
    throw toAuthError(error, { InvalidParameterException: ALREADY_CONFIRMED });
  });
}

/** Cognito responde igual si el correo no existe: no revela quién tiene cuenta. */
export async function requestPasswordReset(email: string): Promise<void> {
  if (!email) throw new Error("Escribe tu correo.");
  await cognito.resetPassword({ username: email }).catch((error) => {
    const cannotReset =
      "Esta cuenta no puede cambiar su contraseña. Si te registraste con Google, usa “Continuar con Google”.";
    throw toAuthError(error, {
      NotAuthorizedException: cannotReset,
      InvalidParameterException: cannotReset,
    });
  });
}

export async function resetPassword({
  email,
  code,
  password,
}: ResetPasswordValues): Promise<void> {
  await cognito
    .confirmResetPassword({
      username: email,
      confirmationCode: code,
      newPassword: password,
    })
    .catch((error) => {
      throw toAuthError(error);
    });
}
