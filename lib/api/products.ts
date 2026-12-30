import {
  toProduct,
  toProductsPage,
  type ApiProduct,
  type ApiProductsPage,
} from "@/lib/adapters/product";
import { apiRequest, isApiError, nullIfMissing } from "@/lib/api/client";
import type {
  Product,
  ProductInput,
  ProductPatch,
  ProductsPage,
  ProductsQuery,
} from "@/lib/types/product";
import { toQueryString } from "@/lib/utils/query-string";

/** Códigos de lambda-products-v1. */
const NOT_FOUND = 10;
const ERRORS = {
  [NOT_FOUND]: "El producto ya no existe.",
  13: "La categoría elegida ya no existe. Elige otra.",
  14: "Una de las fotos ya no existe. Recarga la página.",
};

export const getProductsPage = async (
  query: ProductsQuery,
): Promise<ProductsPage> =>
  toProductsPage(
    await apiRequest<ApiProductsPage>(`/products${toQueryString(query)}`),
  );

/** Devuelve null si el producto no existe o se eliminó. */
export async function getProduct(id: string): Promise<Product | null> {
  const product = await nullIfMissing(
    apiRequest<ApiProduct>(`/products/${encodeURIComponent(id)}`),
    NOT_FOUND,
  );
  return product && toProduct(product);
}

export const createProduct = (body: ProductInput): Promise<{ id: string }> =>
  apiRequest("/products", { method: "POST", body, errors: ERRORS });

export const updateProduct = (id: string, body: ProductPatch): Promise<void> =>
  apiRequest(`/products/${id}`, { method: "PATCH", body, errors: ERRORS });

/**
 * La API elimina de uno en uno. Si alguno falla, los demás igual se eliminan;
 * al reintentar, los que ya no existen cuentan como eliminados.
 */
export async function deleteProducts(ids: string[]): Promise<void> {
  const results = await Promise.allSettled(
    ids.map((id) => apiRequest(`/products/${id}`, { method: "DELETE" })),
  );
  const failed = results.find(
    (result) =>
      result.status === "rejected" && !isApiError(result.reason, NOT_FOUND),
  );
  if (failed?.status === "rejected") throw failed.reason;
}
