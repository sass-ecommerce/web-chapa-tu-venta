import { useRef } from "react";

/**
 * Radix solo devuelve el foco si la ventana tiene su propio botón de apertura.
 * Las que se abren desde un estado o un menú lo perdían al cerrarse.
 */
export function useReturnFocus() {
  const origin = useRef<HTMLElement | null>(null);

  return {
    onOpenAutoFocus: () => {
      const active = document.activeElement as HTMLElement | null;
      // Desde un menú se vuelve al botón que lo abrió: la opción ya no estará.
      const triggerId = active
        ?.closest("[role=menu]")
        ?.getAttribute("aria-labelledby");
      origin.current = triggerId ? document.getElementById(triggerId) : active;
    },
    onCloseAutoFocus: (event: Event) => {
      event.preventDefault();
      // Si se eliminó con lo que contenía, se sigue desde el contenido.
      const target = origin.current?.isConnected
        ? origin.current
        : document.querySelector("main");
      target?.focus();
    },
  };
}
