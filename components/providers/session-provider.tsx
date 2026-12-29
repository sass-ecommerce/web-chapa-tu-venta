"use client";

import { useEffect } from "react";

import { getSignedInUserId } from "@/lib/api/session";
import { useRestoreSession } from "@/lib/hooks/use-restore-session";
import { useSessionStore } from "@/lib/stores/session-store";

/** Carga la sesión al abrir el panel y la revisa al volver a la pestaña. */
export function SessionProvider({ children }: { children: React.ReactNode }) {
  const restore = useRestoreSession();

  useEffect(() => {
    void restore();

    // En otra pestaña pudo cerrar la sesión o entrar con otra cuenta.
    const onVisible = async () => {
      const { status } = useSessionStore.getState();
      if (document.visibilityState !== "visible" || status !== "ready") return;
      const userId = await getSignedInUserId().catch(() => undefined);
      const current = useSessionStore.getState().session?.id ?? null;
      if (userId !== undefined && userId !== current) void restore();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [restore]);

  return children;
}
