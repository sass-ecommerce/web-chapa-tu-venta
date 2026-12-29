import { create } from "zustand";

/** La fila que se está escribiendo: una nueva o el nombre de una existente. */
export type CategoryDraft =
  { kind: "create"; parentId: string | null } | { kind: "rename"; id: string };

interface CategoriesState {
  search: string;
  /** Se guardan las cerradas: al entrar, el árbol se ve completo. */
  collapsedIds: string[];
  draft: CategoryDraft | null;
  deletingId: string | null;
  setSearch: (search: string) => void;
  toggleCollapsed: (id: string) => void;
  setCollapsed: (ids: string[]) => void;
  startCreate: (parentId: string | null) => void;
  startRename: (id: string) => void;
  clearDraft: () => void;
  setDeletingId: (id: string | null) => void;
}

export const useCategoriesStore = create<CategoriesState>((set) => ({
  search: "",
  collapsedIds: [],
  draft: null,
  deletingId: null,
  setSearch: (search) => set({ search, draft: null }),
  toggleCollapsed: (id) =>
    set(({ collapsedIds }) => ({
      collapsedIds: collapsedIds.includes(id)
        ? collapsedIds.filter((collapsed) => collapsed !== id)
        : [...collapsedIds, id],
    })),
  setCollapsed: (collapsedIds) => set({ collapsedIds }),
  // Se quita la búsqueda y se abre el padre: si no, la fila nueva no se vería.
  startCreate: (parentId) =>
    set(({ collapsedIds }) => ({
      search: "",
      collapsedIds: collapsedIds.filter((id) => id !== parentId),
      draft: { kind: "create", parentId },
    })),
  startRename: (id) => set({ draft: { kind: "rename", id } }),
  clearDraft: () => set({ draft: null }),
  setDeletingId: (deletingId) => set({ deletingId }),
}));
