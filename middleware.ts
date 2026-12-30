import { NextResponse, type NextRequest } from "next/server";

import { getAccessToken } from "@/lib/api/server-session";
import { COGNITO_API, COGNITO_DOMAIN } from "@/lib/config/cognito";

const PUBLIC_PAGES = new Set([
  "/sign-in",
  "/sign-up",
  "/verify-email",
  "/forgot-password",
  "/reset-password",
  "/auth/callback",
]);

/**
 * Solo corren los scripts del panel (los que llevan el nonce de esta visita):
 * los tokens están en cookies que un script ajeno podría leer.
 */
const contentSecurityPolicy = (nonce: string) => {
  const devOnly =
    process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : "";
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${devOnly}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    `connect-src 'self' ${COGNITO_API} https://${COGNITO_DOMAIN} ${process.env.UPLOADS_ORIGIN}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
};

/**
 * Sin sesión, las páginas del panel llevan a iniciar sesión. Next 16 llama
 * proxy.ts a este archivo; se usa middleware.ts, igual que la tienda pública,
 * porque es lo que ya funciona en Amplify Hosting.
 */
export async function middleware(request: NextRequest) {
  const nonce = btoa(crypto.randomUUID());
  const policy = contentSecurityPolicy(nonce);

  const headers = new Headers(request.headers);
  headers.set("x-nonce", nonce);
  headers.set("Content-Security-Policy", policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", policy);

  if (PUBLIC_PAGES.has(request.nextUrl.pathname)) return response;

  const token = await getAccessToken({ request, response }).catch(() => null);
  return token
    ? response
    : NextResponse.redirect(new URL("/sign-in", request.url));
}

export const config = {
  matcher: "/((?!api/|_next/static|_next/image|favicon.ico).*)",
};
