import { mockRequest, type MockDb } from "@/lib/mocks/mock-backend";
import type { MockCollection } from "@/lib/mocks/mock-collections";
import type { Collection, CollectionPatch } from "@/lib/types/collection";
import type { Product, ProductsPage } from "@/lib/types/product";
import { sortedImages } from "@/lib/utils/product-form";

/** Los que siguen existiendo, del último agregado al primero. */
const productsOf = (db: MockDb, { products }: MockCollection): Product[] =>
  [...products]
    .sort((a, b) => b.addedAt.localeCompare(a.addedAt))
    .flatMap(
      ({ productId }) => db.products.find(({ id }) => id === productId) ?? [],
    );

const toCollection = (db: MockDb, stored: MockCollection): Collection => {
  const products = productsOf(db, stored);
  return {
    id: stored.id,
    name: stored.name,
    coverImageKey: stored.coverImageKey,
    coverImageUrl: stored.coverImageUrl,
    createdAt: stored.createdAt,
    updatedAt: stored.updatedAt,
    tenantId: "4957d419-0000-4000-8000-000000000001",
    previewImageUrls: products
      .flatMap((product) => sortedImages(product)[0]?.url ?? [])
      .slice(0, 4),
    productsCount: products.length,
  };
};

const change = (
  db: MockDb,
  id: string,
  update: (collection: MockCollection, now: string) => MockCollection,
) => {
  if (!db.collections.some((collection) => collection.id === id)) {
    throw new Error("La colección ya no existe.");
  }
  const now = new Date().toISOString();
  db.collections = db.collections.map((collection) =>
    collection.id === id
      ? { ...update(collection, now), updatedAt: now }
      : collection,
  );
};

export const getCollections = (): Promise<Collection[]> =>
  mockRequest((db) =>
    db.collections.map((collection) => toCollection(db, collection)),
  );

/** Devuelve null si la colección no existe o se eliminó. */
export const getCollection = (id: string): Promise<Collection | null> =>
  mockRequest((db) => {
    const stored = db.collections.find((collection) => collection.id === id);
    return stored ? toCollection(db, stored) : null;
  });

export const getCollectionProducts = (
  id: string,
  { page, limit }: { page: number; limit: number },
): Promise<ProductsPage> =>
  mockRequest((db) => {
    const stored = db.collections.find((collection) => collection.id === id);
    const products = stored ? productsOf(db, stored) : [];
    const start = (page - 1) * limit;
    return {
      products: products.slice(start, start + limit),
      meta: {
        total: products.length,
        page,
        limit,
        totalPages: Math.ceil(products.length / limit),
      },
    };
  });

export const createCollection = (name: string): Promise<{ id: string }> =>
  mockRequest((db) => {
    const id = crypto.randomUUID();
    db.collections = [
      {
        id,
        name,
        coverImageKey: null,
        coverImageUrl: null,
        products: [],
        createdAt: new Date().toISOString(),
        updatedAt: null,
      },
      ...db.collections,
    ];
    return { id };
  });

/** Sube la portada y devuelve la clave con la que se asocia a la colección. */
export const uploadCollectionCover = (
  id: string,
  file: File,
): Promise<string> =>
  mockRequest((db) => {
    const s3Key = `mock/collections/${id}/${crypto.randomUUID()}`;
    db.uploads[s3Key] = URL.createObjectURL(file);
    return s3Key;
  });

export const updateCollection = (
  id: string,
  { name, coverImageKey }: CollectionPatch,
): Promise<void> =>
  mockRequest((db) =>
    change(db, id, (collection) => ({
      ...collection,
      name: name ?? collection.name,
      ...(coverImageKey !== undefined && {
        coverImageKey,
        coverImageUrl: coverImageKey && db.uploads[coverImageKey],
      }),
    })),
  );

export const deleteCollections = (ids: string[]): Promise<void> =>
  mockRequest((db) => {
    db.collections = db.collections.filter(({ id }) => !ids.includes(id));
  });

export const addCollectionProducts = (
  id: string,
  productIds: string[],
): Promise<void> =>
  mockRequest((db) =>
    change(db, id, (collection, addedAt) => {
      const present = collection.products.map(({ productId }) => productId);
      return {
        ...collection,
        products: [
          ...collection.products,
          ...productIds
            .filter((productId) => !present.includes(productId))
            .map((productId) => ({ productId, addedAt })),
        ],
      };
    }),
  );

export const removeCollectionProducts = (
  id: string,
  productIds: string[],
): Promise<void> =>
  mockRequest((db) =>
    change(db, id, (collection) => ({
      ...collection,
      products: collection.products.filter(
        ({ productId }) => !productIds.includes(productId),
      ),
    })),
  );
