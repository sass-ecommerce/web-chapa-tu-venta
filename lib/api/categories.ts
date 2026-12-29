import { mockRequest } from "@/lib/mocks/mock-backend";
import type { Category, CategoryInput } from "@/lib/types/category";

/** Todas las categorías, de todos los niveles. */
export const getCategories = (): Promise<Category[]> =>
  mockRequest((db) =>
    db.categories.map((category) => ({
      ...category,
      childrenCount: db.categories.filter(
        ({ parentId }) => parentId === category.id,
      ).length,
    })),
  );

export const createCategory = ({
  name,
  slug,
  parentId,
}: CategoryInput): Promise<void> =>
  mockRequest((db) => {
    if (db.categories.some((category) => category.slug === slug)) {
      throw new Error("Ya tienes una categoría con ese nombre.");
    }
    if (parentId && !db.categories.some(({ id }) => id === parentId)) {
      throw new Error("La categoría que la contiene ya no existe.");
    }
    db.categories = [
      ...db.categories,
      {
        id: crypto.randomUUID(),
        tenantId: "4957d419-0000-4000-8000-000000000001",
        parentId,
        type: parentId ? "CHILDREN" : "BASE",
        name,
        slug,
        childrenCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: null,
        deletedAt: null,
      },
    ];
  });

/** Solo cambia el nombre, como la app: el slug se conserva. */
export const renameCategory = (id: string, name: string): Promise<void> =>
  mockRequest((db) => {
    db.categories = db.categories.map((category) =>
      category.id === id
        ? { ...category, name, updatedAt: new Date().toISOString() }
        : category,
    );
    db.products = db.products.map((product) =>
      product.category?.id === id
        ? { ...product, category: { ...product.category, name } }
        : product,
    );
  });

/** La API rechaza las que tienen subcategorías; con productos sí se puede. */
export const deleteCategory = (id: string): Promise<void> =>
  mockRequest((db) => {
    if (db.categories.some(({ parentId }) => parentId === id)) {
      throw new Error("Elimina primero sus subcategorías.");
    }
    db.categories = db.categories.filter((category) => category.id !== id);
    db.products = db.products.map((product) =>
      product.categoryId === id
        ? { ...product, categoryId: null, category: null }
        : product,
    );
  });
