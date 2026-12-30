import { useCallback } from "react";

import { loadSession } from "@/lib/api/session";
import { useSessionStore } from "@/lib/stores/session-store";

/** Vuelve a cargar los datos de quien tiene la sesión en este navegador. */
export function useRestoreSession() {
  return useCallback(async () => {
    const { setSession, setStatus } = useSessionStore.getState();
    setStatus("loading");
    try {
      setSession(await loadSession());
    } catch {
      // Si la API respondió 401, la sesión ya se cerró.
      if (useSessionStore.getState().status === "loading") setStatus("error");
    }
  }, []);
}
