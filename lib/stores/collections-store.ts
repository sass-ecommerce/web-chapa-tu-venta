import { create } from "zustand";

interface CollectionsState {
  search: string;
  selectedIds: string[];
  /** La colección abierta en el formulario; "new" crea una. */
  editing: string | null;
  deletingIds: string[];
  setSearch: (search: string) => void;
  toggleSelected: (id: string) => void;
  clearSelected: () => void;
  setEditing: (editing: string | null) => void;
  setDeletingIds: (ids: string[]) => void;
}

export const useCollectionsStore = create<CollectionsState>((set) => ({
  search: "",
  selectedIds: [],
  editing: null,
  deletingIds: [],
  // Buscar limpia la selección: nunca queda marcado algo que no se ve.
  setSearch: (search) => set({ search, selectedIds: [] }),
  toggleSelected: (id) =>
    set(({ selectedIds }) => ({
      selectedIds: selectedIds.includes(id)
        ? selectedIds.filter((selected) => selected !== id)
        : [...selectedIds, id],
    })),
  clearSelected: () => set({ selectedIds: [] }),
  setEditing: (editing) => set({ editing }),
  setDeletingIds: (deletingIds) => set({ deletingIds }),
}));
