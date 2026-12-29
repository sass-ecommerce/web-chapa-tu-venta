import { createServerRunner } from "@aws-amplify/adapter-nextjs";
import { fetchAuthSession } from "aws-amplify/auth/server";

import { USER_POOL_CLIENT_ID, USER_POOL_ID } from "@/lib/config/cognito";

const { runWithAmplifyServerContext } = createServerRunner({
  config: {
    Auth: {
      Cognito: {
        userPoolId: USER_POOL_ID,
        userPoolClientId: USER_POOL_CLIENT_ID,
      },
    },
  },
});

type ServerContext = Parameters<
  typeof runWithAmplifyServerContext
>[0]["nextServerContext"];

/**
 * El access token de las cookies, con la firma revisada. Si venció lo renueva
 * y escribe las cookies nuevas. null si no hay sesión.
 */
export const getAccessToken = (
  nextServerContext: ServerContext,
): Promise<string | null> =>
  runWithAmplifyServerContext({
    nextServerContext,
    operation: async (context) => {
      const { tokens } = await fetchAuthSession(context);
      return tokens?.accessToken.toString() ?? null;
    },
  });
