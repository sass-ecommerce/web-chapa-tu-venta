import { Amplify } from "aws-amplify";
// Termina el login con Google cuando la página vuelve de Cognito.
import "aws-amplify/auth/enable-oauth-listener";

import {
  COGNITO_DOMAIN,
  USER_POOL_CLIENT_ID,
  USER_POOL_ID,
} from "@/lib/config/cognito";

if (typeof window !== "undefined") {
  const { origin } = window.location;
  Amplify.configure(
    {
      Auth: {
        Cognito: {
          userPoolId: USER_POOL_ID,
          userPoolClientId: USER_POOL_CLIENT_ID,
          loginWith: {
            email: true,
            oauth: {
              domain: COGNITO_DOMAIN,
              scopes: ["openid", "email", "profile"],
              // Deben estar en el app client web (ctv-infraestructura-aws).
              redirectSignIn: [`${origin}/auth/callback`],
              redirectSignOut: [`${origin}/sign-in`],
              responseType: "code",
            },
          },
        },
      },
    },
    // Guarda la sesión en cookies, para que el servidor de Next la pueda leer.
    { ssr: true },
  );
}
