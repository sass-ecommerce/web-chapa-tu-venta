/**
 * Falta conectar el almacenamiento: mientras tanto, el panel no deja elegir
 * fotos nuevas. Las que ya existen sí se pueden ordenar y quitar.
 */
export const UPLOADS_ENABLED: boolean = false;

/** Sube una foto y devuelve la clave con la que se asocia a su dueño. */
export const uploadPhoto: (
  folder: "products" | "collections",
  ownerId: string,
  file: File,
) => Promise<string> = () =>
  Promise.reject(new Error("Todavía no se pueden subir fotos."));
