import type { Category } from "@/lib/types/category";

/** De la raíz a la categoría. Vacío si no tiene o si ya no existe. */
export function categoryTrail(
  categories: Category[],
  id: string | null,
): Category[] {
  const trail: Category[] = [];
  let current = categories.find((category) => category.id === id);
  while (current && !trail.includes(current)) {
    trail.unshift(current);
    const { parentId } = current;
    current = categories.find((category) => category.id === parentId);
  }
  return trail;
}

export const trailLabel = (trail: { name: string }[]) =>
  trail.map(({ name }) => name).join(" › ");

/** Cada categoría seguida de sus subcategorías, para mostrarlas en una lista. */
export function categoriesInTreeOrder(
  categories: Category[],
  parentId: string | null = null,
): Category[] {
  return categories
    .filter((category) => category.parentId === parentId)
    .flatMap((category) => [
      category,
      ...categoriesInTreeOrder(categories, category.id),
    ]);
}

/** Los que coinciden y sus padres, para que el árbol siga teniendo sentido. */
export function searchCategories(
  categories: Category[],
  search: string,
): Category[] {
  const text = plain(search);
  if (!text) return categories;
  const visible = new Set(
    categories
      .filter(({ name }) => plain(name).includes(text))
      .flatMap(({ id }) => categoryTrail(categories, id)),
  );
  return categories.filter((category) => visible.has(category));
}

/** Sin tildes ni mayúsculas, para comparar lo que se busca. */
export const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

/** La misma conversión que hace la app. */
export const toSlug = (text: string) =>
  plain(text)
    .replace(/[^a-z0-9\s]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 200)
    .replace(/-$/, "");

/**
 * El slug no se puede repetir en toda la tienda. Si está ocupado se le antepone
 * el del padre ("viaje-mochilas") y, si aún choca, un número.
 */
export function availableSlug(
  name: string,
  parentId: string | null,
  categories: Category[],
): string {
  const taken = new Set(categories.map(({ slug }) => slug));
  const base = toSlug(name);
  if (!taken.has(base)) return base;
  const parent = categories.find(({ id }) => id === parentId);
  const withParent = parent ? `${parent.slug.slice(0, 50)}-${base}` : base;
  if (!taken.has(withParent)) return withParent;
  let number = 2;
  while (taken.has(`${withParent}-${number}`)) number += 1;
  return `${withParent}-${number}`;
}
