import type { PageMeta, Product, ProductsPage } from "@/lib/types/product";

/** Un producto en las respuestas de /admin/products y /admin/collections. */
export type ApiProduct = Omit<Product, "categoryId" | "description"> & {
  categoryId: string;
  description: string | null;
};

export interface ApiProductsPage {
  products: ApiProduct[];
  meta: PageMeta;
}

export const toProduct = (product: ApiProduct): Product => ({
  ...product,
  // Si la categoría se eliminó, la API conserva su id: aquí es "sin categoría".
  categoryId: product.category ? product.categoryId : null,
  description: product.description ?? undefined,
});

export const toProductsPage = ({
  products,
  meta,
}: ApiProductsPage): ProductsPage => ({
  products: products.map(toProduct),
  meta,
});
