import "@/lib/config/amplify-client";

import { signOut } from "aws-amplify/auth";

import { useSessionStore } from "@/lib/stores/session-store";

const NETWORK_ERROR =
  "No pudimos conectar con el servidor. Inténtalo de nuevo.";
const REJECTED_ERROR =
  "No se pudo completar. Recarga la página e inténtalo de nuevo.";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    /** Código de negocio que devuelve la Lambda. */
    readonly code: number,
    message?: string,
  ) {
    const rejected = status >= 400 && status < 500;
    super(message ?? (rejected ? REJECTED_ERROR : NETWORK_ERROR));
  }
}

/** La API respondió que no: repetir la misma llamada no cambia nada. */
export const isRejection = (error: unknown) =>
  error instanceof ApiError && error.status >= 400 && error.status < 500;

export const isApiError = (error: unknown, code: number) =>
  error instanceof ApiError && error.code === code;

/** null si no existe o si el id de la dirección está mal escrito (400). */
export const nullIfMissing = <T>(
  request: Promise<T>,
  notFoundCode: number,
): Promise<T | null> =>
  request.catch((error) => {
    if (isApiError(error, notFoundCode) || isApiError(error, 400)) return null;
    throw error;
  });

/** Llama a /admin de la API única a través del servidor de Next. */
export async function apiRequest<T>(
  path: string,
  {
    method = "GET",
    body,
    errors = {},
  }: {
    method?: "GET" | "PATCH" | "POST" | "DELETE";
    body?: unknown;
    /** Mensajes por código de negocio, para mostrarlos tal cual. */
    errors?: Record<number, string>;
  } = {},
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
    const code = result?.code ?? 0;
    throw new ApiError(response.status, code, errors[code]);
  }
  return result.data;
}
