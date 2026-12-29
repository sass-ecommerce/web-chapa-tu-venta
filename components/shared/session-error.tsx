"use client";

import { CloudOff } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { useRestoreSession } from "@/lib/hooks/use-restore-session";
import { useSignOut } from "@/lib/hooks/use-sign-out";

/** Hay una sesión, pero no se pudieron cargar los datos de la cuenta. */
export function SessionError() {
  const restore = useRestoreSession();
  const signOut = useSignOut();

  return (
    <EmptyState
      page
      icon={CloudOff}
      title="No pudimos cargar tu cuenta"
      description="Revisa tu internet e inténtalo de nuevo."
    >
      <Button onClick={restore}>Reintentar</Button>
      <Button variant="outline" onClick={signOut}>
        Cerrar sesión
      </Button>
    </EmptyState>
  );
}
