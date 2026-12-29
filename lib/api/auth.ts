import {
  findAccount,
  isRegistered,
  saveAccount,
} from "@/lib/mocks/mock-accounts";
import {
  MOCK_CODE,
  MOCK_EMAILS,
  MOCK_WRONG_PASSWORD,
  mockSession,
} from "@/lib/mocks/mock-session";
import type { Session } from "@/lib/types/session";
import type {
  ResetPasswordValues,
  SignInValues,
  SignUpValues,
  VerifyEmailValues,
} from "@/lib/validations/auth";

const wait = () => new Promise((done) => setTimeout(done, 700));

/** La cuenta existe, pero falta escribir el código que llegó al correo. */
export class UnconfirmedAccountError extends Error {
  constructor() {
    super("Tu cuenta aún no está confirmada. Revisa tu correo.");
  }
}

const checkCode = (code: string) => {
  if (code !== MOCK_CODE) {
    throw new Error("El código no es correcto. Revísalo o pide uno nuevo.");
  }
};

export async function signIn({
  email,
  password,
}: SignInValues): Promise<Session> {
  await wait();
  if (password === MOCK_WRONG_PASSWORD) {
    throw new Error(
      "El correo o la contraseña no coinciden. Inténtalo otra vez.",
    );
  }
  const account = findAccount(email);
  if (account && !account.confirmed) throw new UnconfirmedAccountError();
  return account?.session ?? mockSession(email);
}

export async function signInWithGoogle(): Promise<Session> {
  await wait();
  const email = "lucia.google@demo.com";
  return findAccount(email)?.session ?? mockSession(email);
}

export async function signUp({
  email,
  firstName,
  lastName,
}: SignUpValues): Promise<void> {
  await wait();
  if (email === MOCK_EMAILS.registeredWithGoogle) {
    throw new Error(
      "Este correo ya está registrado con Google. Usa “Continuar con Google”.",
    );
  }
  if (isRegistered(email)) {
    throw new Error("Ya existe una cuenta con este correo.");
  }
  saveAccount(email, {
    confirmed: false,
    session: { user: { email, firstName, lastName }, tenant: null },
  });
}

export async function confirmSignUp({
  email,
  code,
}: VerifyEmailValues): Promise<void> {
  await wait();
  checkCode(code);
  const account = findAccount(email);
  if (account) saveAccount(email, { ...account, confirmed: true });
}

export async function resendCode(email: string): Promise<void> {
  await wait();
  if (!email) throw new Error("Escribe tu correo.");
}

/** No dice si el correo existe: así nadie puede averiguar quién tiene cuenta. */
export async function requestPasswordReset(email: string): Promise<void> {
  await wait();
  if (email === MOCK_EMAILS.failingStore) {
    throw new Error("No pudimos enviar el código. Inténtalo de nuevo.");
  }
}

export async function resetPassword({
  code,
}: ResetPasswordValues): Promise<void> {
  await wait();
  checkCode(code);
}
