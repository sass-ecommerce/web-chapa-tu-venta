"use client";

import { Button } from "@/components/ui/button";
import { useSessionReady } from "@/lib/stores/session-store";

/**
 * Deshabilitado hasta que la página carga su código. Antes de eso el navegador
 * enviaría el formulario por su cuenta, con la contraseña en la URL; sin botón
 * de envío activo tampoco lo hace al pulsar Enter.
 */
export function SubmitButton({
  busy,
  children,
}: {
  busy: boolean;
  children: React.ReactNode;
}) {
  const ready = useSessionReady();

  return (
    <Button type="submit" className="h-10 font-bold" disabled={busy || !ready}>
      {children}
    </Button>
  );
}
