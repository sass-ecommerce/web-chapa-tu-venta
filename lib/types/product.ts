/** Mismo formato que /admin/products (lambda-products-v1). */
export interface ProductCategory {
  id: string;
  parentId: string | null;
  name: string;
  slug: string;
}

export interface ProductImage {
  id: string;
  s3Key: string;
  url: string | null;
  isPrimary: boolean;
  sortOrder: number;
}

export interface ProductAttribute {
  attributeKey: string;
  attributeLabel: string;
  value: string;
}

export interface Product {
  id: string;
  tenantId: string;
  categoryId: string | null;
  name: string;
  description?: string;
  basePrice: number;
  isActive: boolean;
  category?: ProductCategory | null;
  /** Ruta completa, de la raíz a la categoría. Solo viene en el detalle. */
  categories?: ProductCategory[];
  images: ProductImage[];
  attributes?: ProductAttribute[];
  createdAt?: string;
  updatedAt?: string;
}

/** Lo que acepta POST /admin/products. */
export interface ProductInput {
  name: string;
  categoryId: string;
  description: string | null;
  basePrice: number;
  isActive: boolean;
  attributes: ProductAttribute[];
}

/** Una foto ya guardada (id) o una recién subida (s3Key). */
export type ProductImageRef = { id: string } | { s3Key: string };

/**
 * Lo que acepta PATCH /admin/products/{id}: solo lo que cambió. `images` es la
 * lista final en orden: la primera es la portada y las que faltan se quitan.
 */
export type ProductPatch = Partial<ProductInput> & {
  images?: ProductImageRef[];
};

export interface PageMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ProductsPage {
  products: Product[];
  meta: PageMeta;
}

/** Filtros que ya acepta GET /admin/products. */
export interface ProductsQuery {
  page: number;
  limit: number;
  name?: string;
  categoryId?: string;
  isActive?: boolean;
}
