import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Pide confirmación antes de salir con cambios sin guardar. Cubre los enlaces
 * del panel, el botón Atrás y el cierre de la pestaña (ese aviso lo pone el
 * navegador). Next no permite bloquear la navegación, así que para el botón
 * Atrás se agrega una entrada repetida al historial y se avisa al salir de ella.
 */
export function useLeaveGuard(active: boolean) {
  const router = useRouter();
  const [pendingLeave, setPendingLeave] = useState<(() => void) | null>(null);
  const activeRef = useRef(active);
  const guarded = useRef(false);

  /** Quita la entrada repetida, si la hay, y luego navega. */
  const leave = useCallback((navigate: () => void) => {
    activeRef.current = false;
    if (!guarded.current) return navigate();
    guarded.current = false;
    window.addEventListener("popstate", () => setTimeout(navigate), {
      once: true,
    });
    window.history.back();
  }, []);

  useEffect(() => {
    activeRef.current = active;
    if (!active) return;

    if (!guarded.current) {
      guarded.current = true;
      window.history.pushState(window.history.state, "");
    }
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (activeRef.current) event.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [active]);

  useEffect(() => {
    const onPopState = () => {
      if (!guarded.current) return;
      guarded.current = false;
      if (!activeRef.current) return window.history.back();
      window.history.pushState(window.history.state, "");
      guarded.current = true;
      setPendingLeave(() => () => leave(() => window.history.back()));
    };

    const onClick = (event: MouseEvent) => {
      if (!activeRef.current || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const link = (event.target as Element).closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;
      if (link.target === "_blank" || link.origin !== location.origin) return;
      // Link de Next respeta preventDefault y no navega.
      event.preventDefault();
      const { pathname, search } = link;
      setPendingLeave(() => () => leave(() => router.push(pathname + search)));
    };

    window.addEventListener("popstate", onPopState);
    window.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("click", onClick, true);
    };
  }, [leave, router]);

  return {
    leave,
    leaving: pendingLeave !== null,
    confirmLeave: () => {
      setPendingLeave(null);
      pendingLeave?.();
    },
    cancelLeave: () => setPendingLeave(null),
  };
}
