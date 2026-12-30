import type { Category } from "@/lib/types/category";

/** GET /admin/categories: `parentId` solo viene al pedir todos los niveles. */
export type ApiCategory = Omit<Category, "parentId"> & {
  parentId?: string | null;
};

export const toCategory = (category: ApiCategory): Category => ({
  ...category,
  parentId: category.parentId ?? null,
});
