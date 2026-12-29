"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import { useSessionReady, useSessionStore } from "@/lib/stores/session-store";

/**
 * Lleva a cada quien a donde le toca: con tienda, al panel; con sesión y sin
 * tienda, a registrarla. Los formularios solo guardan la sesión.
 */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const onRegisterStore = usePathname() === "/register-store";
  const ready = useSessionReady();
  const session = useSessionStore((state) => state.session);

  const target = session?.tenant
    ? "/home"
    : session && !onRegisterStore
      ? "/register-store"
      : !session && onRegisterStore
        ? "/sign-in"
        : null;

  useEffect(() => {
    if (ready && target) router.replace(target);
  }, [ready, target, router]);

  return children;
}
