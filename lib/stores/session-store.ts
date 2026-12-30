import { create } from "zustand";

import type { Session, SessionUser, Tenant } from "@/lib/types/session";

interface SessionState {
  /** loading hasta saber si alguien inició sesión en este navegador. */
  status: "loading" | "ready" | "error";
  session: Session | null;
  setStatus: (status: SessionState["status"]) => void;
  setSession: (session: Session | null) => void;
  setUser: (user: SessionUser) => void;
  setTenant: (tenant: Tenant) => void;
}

/**
 * Los datos de quien inició sesión, solo en memoria. Lo que da acceso son las
 * cookies de Amplify, y quien lo comprueba es la API.
 */
export const useSessionStore = create<SessionState>()((set) => ({
  status: "loading",
  session: null,
  setStatus: (status) => set({ status }),
  setSession: (session) => set({ status: "ready", session }),
  setUser: (user) =>
    set((state) => ({ session: state.session && { ...state.session, user } })),
  setTenant: (tenant) =>
    set((state) => ({
      session: state.session && { ...state.session, tenant },
    })),
}));

/** false en el servidor y hasta saber si hay una sesión. */
export const useSessionReady = () =>
  useSessionStore((state) => state.status === "ready");
