import { mockRequest } from "@/lib/mocks/mock-backend";
import type {
  Product,
  ProductInput,
  ProductPatch,
  ProductsPage,
  ProductsQuery,
} from "@/lib/types/product";
import { categoryTrail } from "@/lib/utils/category-tree";

export const getProductsPage = ({
  page,
  limit,
  name,
  categoryId,
  isActive,
}: ProductsQuery): Promise<ProductsPage> =>
  mockRequest((db) => {
    const search = name?.trim().toLowerCase();
    const matches = db.products.filter(
      (product) =>
        (!search || product.name.toLowerCase().includes(search)) &&
        (!categoryId || product.categoryId === categoryId) &&
        (isActive === undefined || product.isActive === isActive),
    );
    const start = (page - 1) * limit;
    return {
      products: matches.slice(start, start + limit),
      meta: {
        total: matches.length,
        page,
        limit,
        totalPages: Math.ceil(matches.length / limit),
      },
    };
  });

/** Devuelve null si el producto no existe o se eliminó. */
export const getProduct = (id: string): Promise<Product | null> =>
  mockRequest((db) => {
    const product = db.products.find((candidate) => candidate.id === id);
    if (!product) return null;
    return {
      ...product,
      categories: categoryTrail(db.categories, product.categoryId),
    };
  });

export const createProduct = (input: ProductInput): Promise<{ id: string }> =>
  mockRequest((db) => {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    db.products = [
      {
        ...input,
        id,
        tenantId: "4957d419-0000-4000-8000-000000000001",
        description: input.description ?? undefined,
        category: categoryTrail(db.categories, input.categoryId).at(-1),
        images: [],
        createdAt: now,
        updatedAt: now,
      },
      ...db.products,
    ];
    return { id };
  });

/** Sube una foto y devuelve la clave con la que se asocia al producto. */
export const uploadProductPhoto = (
  productId: string,
  file: File,
): Promise<string> =>
  mockRequest((db) => {
    const s3Key = `mock/${productId}/${crypto.randomUUID()}`;
    db.uploads[s3Key] = URL.createObjectURL(file);
    return s3Key;
  });

export const updateProduct = (
  id: string,
  { images, description, ...patch }: ProductPatch,
): Promise<void> =>
  mockRequest((db) => {
    if (!db.products.some((product) => product.id === id)) {
      throw new Error("El producto ya no existe.");
    }
    db.products = db.products.map((product) => {
      if (product.id !== id) return product;
      const categoryId = patch.categoryId ?? product.categoryId;
      return {
        ...product,
        ...patch,
        description:
          description === undefined
            ? product.description
            : (description ?? undefined),
        category: categoryTrail(db.categories, categoryId).at(-1) ?? null,
        images: images
          ? images.flatMap((ref, sortOrder) => {
              const image =
                "id" in ref
                  ? product.images.find((saved) => saved.id === ref.id)
                  : {
                      id: crypto.randomUUID(),
                      s3Key: ref.s3Key,
                      url: db.uploads[ref.s3Key],
                    };
              return image
                ? [{ ...image, sortOrder, isPrimary: sortOrder === 0 }]
                : [];
            })
          : product.images,
        updatedAt: new Date().toISOString(),
      };
    });
  });

export const setProductActive = (
  id: string,
  isActive: boolean,
): Promise<void> =>
  mockRequest((db) => {
    db.products = db.products.map((product) =>
      product.id === id ? { ...product, isActive } : product,
    );
  });

export const deleteProducts = (ids: string[]): Promise<void> =>
  mockRequest((db) => {
    db.products = db.products.filter((product) => !ids.includes(product.id));
  });
