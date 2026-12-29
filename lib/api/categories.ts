import { toCategory, type ApiCategory } from "@/lib/adapters/category";
import { apiRequest } from "@/lib/api/client";
import type { Category, CategoryInput } from "@/lib/types/category";

/** Códigos de lambda-categories-v1. */
const ERRORS = {
  20: "Esa categoría ya no existe.",
  21: "Ya tienes una categoría con ese nombre. Inténtalo de nuevo.",
  22: "La categoría que la contiene ya no existe.",
  23: "Elimina primero sus subcategorías.",
};

/** Todas las categorías, de todos los niveles. */
export const getCategories = async (): Promise<Category[]> =>
  (await apiRequest<ApiCategory[]>("/categories?all=true")).map(toCategory);

export const createCategory = (body: CategoryInput): Promise<void> =>
  apiRequest("/categories", { method: "POST", body, errors: ERRORS });

/** Solo cambia el nombre, como la app: el slug se conserva. */
export const renameCategory = (id: string, name: string): Promise<void> =>
  apiRequest(`/categories/${id}`, {
    method: "PATCH",
    body: { name },
    errors: ERRORS,
  });

/** La API rechaza las que tienen subcategorías; con productos sí se puede. */
export const deleteCategory = (id: string): Promise<void> =>
  apiRequest(`/categories/${id}`, { method: "DELETE", errors: ERRORS });
