import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { loadSession } from "@/lib/api/session";
import { useSessionStore } from "@/lib/stores/session-store";

/** Vuelve a cargar los datos de quien tiene la sesión en este navegador. */
export function useRestoreSession() {
  const queryClient = useQueryClient();

  return useCallback(async () => {
    const { setSession, setStatus } = useSessionStore.getState();
    setStatus("loading");
    try {
      const session = await loadSession();
      // Entró otra persona: no debe ver los datos de la anterior.
      if (session?.id !== useSessionStore.getState().session?.id) {
        queryClient.clear();
      }
      setSession(session);
    } catch {
      // Si la API respondió 401, la sesión ya se cerró.
      if (useSessionStore.getState().status === "loading") setStatus("error");
    }
  }, [queryClient]);
}
