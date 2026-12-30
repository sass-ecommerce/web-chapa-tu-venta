import { toProductsPage, type ApiProductsPage } from "@/lib/adapters/product";
import { apiRequest, nullIfMissing } from "@/lib/api/client";
import type { Collection, CollectionPatch } from "@/lib/types/collection";
import type { ProductsPage } from "@/lib/types/product";
import { toQueryString } from "@/lib/utils/query-string";

/** Códigos de lambda-collections-v1. */
const NOT_FOUND = 60;
const ERRORS = {
  [NOT_FOUND]: "La colección ya no existe.",
  62: "Alguno de esos productos ya no existe. Recarga la página.",
  63: "Alguna de esas colecciones ya no existe. Recarga la página.",
};

export const getCollections = (): Promise<Collection[]> =>
  apiRequest("/collections");

/** Devuelve null si la colección no existe o se eliminó. */
export const getCollection = (id: string): Promise<Collection | null> =>
  nullIfMissing(
    apiRequest<Collection>(`/collections/${encodeURIComponent(id)}`),
    NOT_FOUND,
  );

export const getCollectionProducts = async (
  id: string,
  query: { page: number; limit: number },
): Promise<ProductsPage> =>
  toProductsPage(
    await apiRequest<ApiProductsPage>(
      `/collections/${id}/products${toQueryString(query)}`,
    ),
  );

export const createCollection = (name: string): Promise<{ id: string }> =>
  apiRequest("/collections", { method: "POST", body: { name } });

export const updateCollection = (
  id: string,
  body: CollectionPatch,
): Promise<void> =>
  apiRequest(`/collections/${id}`, { method: "PATCH", body, errors: ERRORS });

/** Todas o ninguna: si una ya no existe, la API no elimina las demás. */
export const deleteCollections = (ids: string[]): Promise<void> =>
  apiRequest("/collections", {
    method: "DELETE",
    body: { ids },
    errors: ERRORS,
  });

export const addCollectionProducts = (
  id: string,
  productIds: string[],
): Promise<void> =>
  apiRequest(`/collections/${id}/products`, {
    method: "POST",
    body: { productIds },
    errors: ERRORS,
  });

export const removeCollectionProducts = (
  id: string,
  productIds: string[],
): Promise<void> =>
  apiRequest(`/collections/${id}/products`, {
    method: "DELETE",
    body: { productIds },
    errors: ERRORS,
  });
