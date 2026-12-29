/** Mismo formato que /admin/categories (lambda-categories-v1). */
export interface Category {
  id: string;
  tenantId: string;
  parentId: string | null;
  type: "BASE" | "CHILDREN";
  name: string;
  slug: string;
  childrenCount: number;
  createdAt: string;
  updatedAt: string | null;
  deletedAt: string | null;
}

/** Lo que acepta POST /admin/categories. */
export interface CategoryInput {
  name: string;
  slug: string;
  parentId: string | null;
}
