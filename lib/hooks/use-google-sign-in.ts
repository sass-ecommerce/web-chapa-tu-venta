import { useEffect } from "react";
import { useMutation } from "@tanstack/react-query";

import { signInWithGoogle } from "@/lib/api/auth";

export function useGoogleSignIn() {
  const login = useMutation({ mutationFn: signInWithGoogle });
  const { reset } = login;

  // Al volver atrás desde Google el navegador muestra la página como quedó,
  // con el botón en "Conectando…".
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) reset();
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, [reset]);

  return login;
}
