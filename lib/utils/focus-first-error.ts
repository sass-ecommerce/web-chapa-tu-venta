/** Para `onSubmitInvalid`: espera a que los errores estén en pantalla. */
export const focusFirstError = () =>
  requestAnimationFrame(() =>
    document.querySelector<HTMLElement>("form [aria-invalid=true]")?.focus(),
  );
