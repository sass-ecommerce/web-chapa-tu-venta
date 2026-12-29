import { create } from "zustand";

export type ProductsView = "table" | "grid";
export type ProductStatus = "all" | "active" | "paused";

interface ProductsState {
  view: ProductsView;
  search: string;
  categoryId: string | null;
  status: ProductStatus;
  page: number;
  selectedIds: string[];
  setView: (view: ProductsView) => void;
  setSearch: (search: string) => void;
  setCategoryId: (categoryId: string | null) => void;
  setStatus: (status: ProductStatus) => void;
  setPage: (page: number) => void;
  clearFilters: () => void;
  toggleSelected: (id: string) => void;
  setSelected: (ids: string[]) => void;
}

// Cambiar de página o de filtro limpia la selección: nunca queda marcado algo
// que no se está viendo.
const RESET = { page: 1, selectedIds: [] };

export const useProductsStore = create<ProductsState>((set) => ({
  view: "table",
  search: "",
  categoryId: null,
  status: "all",
  page: 1,
  selectedIds: [],
  setView: (view) => set({ view }),
  setSearch: (search) => set({ search, ...RESET }),
  setCategoryId: (categoryId) => set({ categoryId, ...RESET }),
  setStatus: (status) => set({ status, ...RESET }),
  setPage: (page) => set({ page, selectedIds: [] }),
  clearFilters: () =>
    set({ search: "", categoryId: null, status: "all", ...RESET }),
  toggleSelected: (id) =>
    set(({ selectedIds }) => ({
      selectedIds: selectedIds.includes(id)
        ? selectedIds.filter((selected) => selected !== id)
        : [...selectedIds, id],
    })),
  setSelected: (selectedIds) => set({ selectedIds }),
}));
