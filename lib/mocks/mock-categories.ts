import type { Category } from "@/lib/types/category";

const category = (
  id: string,
  name: string,
  slug: string,
  parentId: string | null = null,
): Category => ({
  id,
  tenantId: "4957d419-0000-4000-8000-000000000001",
  parentId,
  type: parentId ? "CHILDREN" : "BASE",
  name,
  slug,
  // La calcula getCategories.
  childrenCount: 0,
  createdAt: "2026-11-20T15:00:00.000Z",
  updatedAt: null,
  deletedAt: null,
});

export const mockCategories: Category[] = [
  category("cat-carteras", "Carteras", "carteras"),
  category("cat-bandoleras", "Bandoleras", "bandoleras", "cat-carteras"),
  category("cat-mochilas", "Mochilas", "mochilas", "cat-carteras"),
  category("cat-escolares", "Escolares", "escolares", "cat-mochilas"),
  category("cat-navidad", "Navidad", "navidad"),
  category("cat-luces", "Luces y renos", "luces-y-renos", "cat-navidad"),
  category("cat-regalos", "Regalos", "regalos"),
];
