import { MOCK_EMAILS, mockSession } from "@/lib/mocks/mock-session";
import type { Session } from "@/lib/types/session";

interface MockAccount {
  confirmed: boolean;
  session: Session;
}

/** Cuentas creadas en esta visita; se pierden al recargar. */
const accounts = new Map<string, MockAccount>([
  [
    MOCK_EMAILS.unconfirmed,
    {
      confirmed: false,
      session: { ...mockSession(MOCK_EMAILS.unconfirmed), tenant: null },
    },
  ],
]);

export const findAccount = (email: string) => accounts.get(email.toLowerCase());

export const saveAccount = (email: string, account: MockAccount) =>
  accounts.set(email.toLowerCase(), account);

/** Guarda lo que cambia de la cuenta, para verlo al volver a entrar. */
export const saveSession = (session: Session) => {
  saveAccount(session.user.email, { confirmed: true, session });
  return session;
};

/** Los correos de los datos de prueba también cuentan como registrados. */
export const isRegistered = (email: string) =>
  accounts.has(email.toLowerCase()) ||
  email === "lucia@demo.com" ||
  Object.values<string>(MOCK_EMAILS).includes(email);
