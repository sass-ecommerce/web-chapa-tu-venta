export interface Category {
  id: string;
  /** null en las del primer nivel. */
  parentId: string | null;
  name: string;
  slug: string;
  childrenCount: number;
}

/** Lo que acepta POST /admin/categories. */
export interface CategoryInput {
  name: string;
  slug: string;
  parentId: string | null;
}
