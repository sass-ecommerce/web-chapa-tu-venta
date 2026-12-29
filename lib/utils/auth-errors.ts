const TOO_MANY = "Demasiados intentos. Inténtalo de nuevo más tarde.";
const EMAIL_FAILED = "No pudimos enviar el correo. Inténtalo de nuevo.";

/** Por el nombre del error de Cognito, como en la app. */
const MESSAGES: Record<string, string> = {
  NotAuthorizedException:
    "El correo o la contraseña no coinciden. Si te registraste con Google, usa “Continuar con Google”.",
  UserNotFoundException:
    "El correo o la contraseña no coinciden. Si te registraste con Google, usa “Continuar con Google”.",
  UsernameExistsException: "Ya existe una cuenta con este correo.",
  CodeMismatchException: "El código no es correcto. Revísalo o pide uno nuevo.",
  ExpiredCodeException: "El código venció. Pide uno nuevo.",
  InvalidPasswordException: "La contraseña no cumple con lo que se pide.",
  PasswordResetRequiredException:
    "Debes crear una contraseña nueva. Usa “¿Olvidaste tu contraseña?”.",
  LimitExceededException: TOO_MANY,
  TooManyRequestsException: TOO_MANY,
  TooManyFailedAttemptsException: TOO_MANY,
  CodeDeliveryFailureException: EMAIL_FAILED,
  NetworkError: "No pudimos conectar. Revisa tu internet e inténtalo de nuevo.",
};

const GENERIC = "Ocurrió un error. Inténtalo de nuevo.";

/** `messages` cambia el texto donde el mismo error significa otra cosa. */
export function toAuthError(
  error: unknown,
  messages: Record<string, string> = {},
): Error {
  const { name = "", message = "" } = (error as Partial<Error> | null) ?? {};
  // Lo rechaza el trigger pre-signup (lambda-cognito-triggers-v1).
  if (message.includes("already exists via social sign-in")) {
    return new Error(
      "Este correo ya está registrado con Google. Usa “Continuar con Google”.",
    );
  }
  return new Error(messages[name] ?? MESSAGES[name] ?? GENERIC);
}
