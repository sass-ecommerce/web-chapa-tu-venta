import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

import { getAccessToken } from "@/lib/api/server-session";

const TIMEOUT_MS = 15_000;

const fail = (status: number, message: string) =>
  Response.json({ code: status, message, errors: null }, { status });

/**
 * Lleva las llamadas del panel a /admin de la API única y les pone el token de
 * la sesión. La API no acepta llamadas directas desde el navegador (CORS).
 */
async function forward(
  request: NextRequest,
  { params }: RouteContext<"/api/admin/[...path]">,
) {
  // Otra página no puede usar la sesión para cambiar datos.
  const isRead = request.method === "GET";
  if (!isRead && request.headers.get("sec-fetch-site") !== "same-origin") {
    return fail(403, "Forbidden");
  }
  const { path } = await params;
  if (path.some((segment) => segment === "." || segment === "..")) {
    return fail(404, "Not found");
  }

  try {
    const token = await getAccessToken({ cookies });
    if (!token) return fail(401, "Unauthorized");

    const target = path.map(encodeURIComponent).join("/");
    const response = await fetch(
      `${process.env.API_URL}/admin/${target}${request.nextUrl.search}`,
      {
        method: request.method,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: isRead ? undefined : (await request.text()) || undefined,
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(TIMEOUT_MS),
      },
    );
    return new Response(response.body, {
      status: response.status,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    const reason = error instanceof Error ? error.name : "unknown";
    console.error(`[api/admin] ${request.method} ${path.join("/")}: ${reason}`);
    return fail(502, "Bad gateway");
  }
}

export { forward as DELETE, forward as GET, forward as PATCH, forward as POST };
