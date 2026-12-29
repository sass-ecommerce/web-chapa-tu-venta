import type { Session } from "@/lib/types/session";

/** Correos que cambian lo que devuelven los datos de prueba. */
export const MOCK_EMAILS = {
  emptyStore: "vacia@demo.com",
  failingStore: "error@demo.com",
  withoutStore: "nueva@demo.com",
  unconfirmed: "sinconfirmar@demo.com",
  registeredWithGoogle: "google@demo.com",
} as const;

export const MOCK_WRONG_PASSWORD = "incorrecta";

/** El código que "llega" por correo. */
export const MOCK_CODE = "123456";

export const DEMO_TENANT_ID = "4957d419-0000-4000-8000-000000000001";
export const DEMO_DOMAIN = "niukin-shop";

export const mockSession = (email: string): Session => ({
  user: { email, firstName: "Lucía", lastName: "Ramos" },
  tenant:
    email === MOCK_EMAILS.withoutStore
      ? null
      : {
          id: email === MOCK_EMAILS.emptyStore ? "vacia" : DEMO_TENANT_ID,
          name: "Niukin Shop",
          domain: DEMO_DOMAIN,
          logoUrl: null,
        },
});
