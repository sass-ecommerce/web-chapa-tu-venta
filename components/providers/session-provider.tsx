"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { getSignedInUserId } from "@/lib/api/session";
import { useRestoreSession } from "@/lib/hooks/use-restore-session";
import { useProductsStore } from "@/lib/stores/products-store";
import { useSessionStore } from "@/lib/stores/session-store";

/** Carga la sesión al abrir el panel y la revisa al volver a la pestaña. */
export function SessionProvider({ children }: { children: React.ReactNode }) {
  const restore = useRestoreSession();
  const queryClient = useQueryClient();

  // Si sale o entra otra persona, no debe ver los datos de la anterior.
  useEffect(
    () =>
      useSessionStore.subscribe(({ session }, { session: previous }) => {
        if (!previous || session?.id === previous.id) return;
        queryClient.clear();
        useProductsStore.getState().clearFilters();
      }),
    [queryClient],
  );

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
