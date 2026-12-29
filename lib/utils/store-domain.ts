/** "Mi Tienda Ñandú" → "mi-tienda-nandu", como lo propone la app. */
export const suggestDomain = (name: string) =>
  cleanDomain(name.trim()).replace(/^-+|-+$/g, "");

/** Lo que se escribe a mano: corrige sin mover los guiones. */
export const cleanDomain = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\p{Mn}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .slice(0, 63);
