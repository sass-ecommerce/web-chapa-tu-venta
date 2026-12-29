export interface SessionUser {
  email: string;
  firstName: string;
  lastName: string;
}

/** Mismo formato que /admin/tenants/me (lambda-tenants-v1). */
export interface Tenant {
  id: string;
  name: string;
  domain: string;
  logoUrl: string | null;
}

export interface Session {
  /** El sub de Cognito. */
  id: string;
  user: SessionUser;
  /** null hasta que registra su tienda. */
  tenant: Tenant | null;
}
