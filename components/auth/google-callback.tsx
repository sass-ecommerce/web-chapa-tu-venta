"use client";

import { AuthLink } from "@/components/auth/auth-link";
import { AuthError, AuthHeading } from "@/components/auth/auth-parts";
import { useSessionStore } from "@/lib/stores/session-store";

const FAILED = new Error("No se completó el ingreso con Google.");

/** Vuelta de Google: Amplify termina el ingreso y AuthGate abre el panel. */
export function GoogleCallback() {
  const { status, session } = useSessionStore();

  if (status === "ready" && !session) {
    return (
      <>
        <AuthHeading title="No pudimos conectar con Google">
          Inténtalo otra vez o entra con tu correo.
        </AuthHeading>
        <AuthError error={FAILED} />
        <AuthLink href="/sign-in">Volver a iniciar sesión</AuthLink>
      </>
    );
  }

  return (
    <div role="status">
      <AuthHeading title="Conectando con Google…">
        Estamos preparando tu tienda.
      </AuthHeading>
    </div>
  );
}
