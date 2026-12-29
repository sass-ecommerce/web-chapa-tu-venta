import "@/lib/config/amplify-client";

import { signOut } from "aws-amplify/auth";

import { useSessionStore } from "@/lib/stores/session-store";

const NETWORK_ERROR =
  "No pudimos conectar con el servidor. Inténtalo de nuevo.";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    /** Código de negocio que devuelve la Lambda. */
    readonly code: number,
    message = NETWORK_ERROR,
  ) {
    super(message);
  }
}

/** Llama a /admin de la API única a través del servidor de Next. */
export async function apiRequest<T>(
  path: string,
  {
    method = "GET",
    body,
  }: { method?: "GET" | "PATCH" | "POST"; body?: unknown } = {},
): Promise<T> {
  const response = await fetch(`/api/admin${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => {
    throw new ApiError(0, 0);
  });
  const result = await response.json().catch(() => null);

  if (response.status === 401) {
    await signOut().catch(() => undefined);
    useSessionStore.getState().setSession(null);
    throw new ApiError(401, 401, "Tu sesión terminó. Vuelve a entrar.");
  }
  if (!response.ok || !result) {
    throw new ApiError(response.status, result?.code ?? 0);
  }
  return result.data;
}
