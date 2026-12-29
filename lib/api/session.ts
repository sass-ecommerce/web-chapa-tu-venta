import "@/lib/config/amplify-client";

import { fetchAuthSession } from "aws-amplify/auth";

import { apiRequest } from "@/lib/api/client";
import type { Session, Tenant } from "@/lib/types/session";

interface Me {
  email: string;
  firstName: string | null;
  lastName: string | null;
}

interface Onboarding {
  createTenant: { tenant: { id: string } | null };
}

export const toSessionUser = ({ email, firstName, lastName }: Me) => ({
  email,
  firstName: firstName ?? "",
  lastName: lastName ?? "",
});

const getTokens = async (forceRefresh = false) =>
  (await fetchAuthSession({ forceRefresh })).tokens;

/** Quién tiene la sesión en este navegador; null si nadie. */
export const getSignedInUserId = async (): Promise<string | null> =>
  (await getTokens())?.accessToken.payload.sub ?? null;

/** Los datos de quien inició sesión y su tienda; null si no hay sesión. */
export async function loadSession(): Promise<Session | null> {
  let tokens = await getTokens();
  // El primer login con Google recibe el token antes de tener el id del usuario.
  if (tokens && !tokens.accessToken.payload.id) tokens = await getTokens(true);
  if (!tokens) return null;

  const [me, { createTenant }] = await Promise.all([
    apiRequest<Me>("/users/me"),
    apiRequest<Onboarding>("/tenants/onboarding"),
  ]);

  // La tienda recién creada, aquí o en la app, no está en el token anterior.
  const tenantId = createTenant.tenant?.id;
  if (tenantId && tokens.accessToken.payload.tenantId !== tenantId) {
    await getTokens(true);
  }

  return {
    id: tokens.accessToken.payload.sub ?? "",
    user: toSessionUser(me),
    tenant: tenantId ? await apiRequest<Tenant>("/tenants/me") : null,
  };
}
