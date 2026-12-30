const required = (name: string, value: string | undefined): string => {
  if (!value) throw new Error(`Falta ${name}. Copia .env.example a .env.local`);
  return value;
};

// Next reemplaza cada variable al compilar: hay que escribir su nombre completo.
export const USER_POOL_ID = required(
  "NEXT_PUBLIC_COGNITO_USER_POOL_ID",
  process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID,
);
export const USER_POOL_CLIENT_ID = required(
  "NEXT_PUBLIC_COGNITO_CLIENT_ID",
  process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID,
);
/** Dominio de Cognito para el login con Google, sin https://. */
export const COGNITO_DOMAIN = required(
  "NEXT_PUBLIC_COGNITO_DOMAIN",
  process.env.NEXT_PUBLIC_COGNITO_DOMAIN,
);
export const COGNITO_API = `https://cognito-idp.${USER_POOL_ID.split("_")[0]}.amazonaws.com`;
