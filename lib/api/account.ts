import { ApiError, apiRequest } from "@/lib/api/client";
import { loadSession, toSessionUser } from "@/lib/api/session";
import type { Session, SessionUser, Tenant } from "@/lib/types/session";
import type { ProfileValues, StoreValues } from "@/lib/validations/account";

/** Códigos de lambda-tenants-v1. */
const DOMAIN_IN_USE = 15;
const ALREADY_HAS_STORE = 21;

/** PATCH /admin/users/me */
export const updateProfile = async (
  values: ProfileValues,
): Promise<SessionUser> =>
  toSessionUser(
    await apiRequest("/users/me", { method: "PATCH", body: values }),
  );

/** POST /admin/tenants. Devuelve la sesión con la tienda ya en el token. */
export async function createStore(
  values: StoreValues,
): Promise<Session | null> {
  await apiRequest("/tenants", { method: "POST", body: values }).catch(
    (error) => {
      const code = error instanceof ApiError ? error.code : 0;
      if (code === DOMAIN_IN_USE) {
        throw new Error("Esa dirección ya está en uso. Elige otra.");
      }
      // Ya la creó en la app o en un intento anterior: se abre esa.
      if (code !== ALREADY_HAS_STORE) throw error;
    },
  );
  return loadSession();
}

/** PATCH /admin/tenants/me. `null` quita el logo. */
export const updateStoreLogo = (logoKey: string | null): Promise<Tenant> =>
  apiRequest("/tenants/me", { method: "PATCH", body: { logoKey } });
