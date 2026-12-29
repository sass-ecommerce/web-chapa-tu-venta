import { imageToDataUrl } from "@/lib/mocks/image-to-data-url";
import { saveSession } from "@/lib/mocks/mock-accounts";
import { mockRequest } from "@/lib/mocks/mock-backend";
import { DEMO_DOMAIN } from "@/lib/mocks/mock-session";
import { useSessionStore } from "@/lib/stores/session-store";
import type { Session } from "@/lib/types/session";
import type { ProfileValues, StoreValues } from "@/lib/validations/account";

/** Cada función devuelve la sesión ya actualizada. */
const update = (change: (session: Session) => Session): Session => {
  const { session } = useSessionStore.getState();
  if (!session) throw new Error("Tu sesión terminó. Vuelve a entrar.");
  return saveSession(change(session));
};

/** PATCH /admin/users/me */
export const updateProfile = (values: ProfileValues): Promise<Session> =>
  mockRequest(() =>
    update((session) => ({ ...session, user: { ...session.user, ...values } })),
  );

/** POST /admin/tenants */
export const createStore = (values: StoreValues): Promise<Session> =>
  mockRequest(() => {
    if (values.domain === DEMO_DOMAIN) {
      throw new Error("Esa dirección ya está en uso. Elige otra.");
    }
    return update((session) => ({
      ...session,
      tenant: { id: crypto.randomUUID(), logoUrl: null, ...values },
    }));
  });

/** Sube el logo y devuelve la clave con la que se asocia a la tienda. */
export async function uploadStoreLogo(file: File): Promise<string> {
  const url = await imageToDataUrl(file);
  return mockRequest((db) => {
    const s3Key = `mock/logo/${crypto.randomUUID()}`;
    db.uploads[s3Key] = url;
    return s3Key;
  });
}

/** PATCH /admin/tenants/me: solo acepta el logo; null lo quita. */
export const updateStoreLogo = (logoKey: string | null): Promise<Session> =>
  mockRequest((db) =>
    update((session) => ({
      ...session,
      tenant: session.tenant && {
        ...session.tenant,
        logoUrl: logoKey && db.uploads[logoKey],
      },
    })),
  );
