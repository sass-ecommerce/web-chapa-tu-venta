"use client";

import { ViewToggle } from "@/components/products/view-toggle";
import { SearchInput } from "@/components/shared/search-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCategories } from "@/lib/queries/categories";
import {
  useProductsStore,
  type ProductStatus,
} from "@/lib/stores/products-store";
import {
  categoriesInTreeOrder,
  categoryTrail,
} from "@/lib/utils/category-tree";

const ALL = "all";

export function ProductsToolbar() {
  const { search, categoryId, status, setSearch, setCategoryId, setStatus } =
    useProductsStore();
  const { data: categories = [] } = useCategories();

  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      <SearchInput
        label="Buscar producto por nombre"
        placeholder="Buscar producto…"
        value={search}
        onChange={setSearch}
        className="w-full sm:w-64 sm:flex-1 lg:max-w-xs"
      />

      <Select
        value={categoryId ?? ALL}
        onValueChange={(value) => setCategoryId(value === ALL ? null : value)}
      >
        <SelectTrigger
          aria-label="Filtrar por categoría"
          className="bg-card min-w-0 flex-[1.6] data-[size=default]:h-9 sm:w-48 sm:flex-none"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectItem value={ALL}>Todas las categorías</SelectItem>
          {categoriesInTreeOrder(categories).map((category) => (
            <SelectItem
              key={category.id}
              value={category.id}
              style={{
                paddingLeft: `${categoryTrail(categories, category.id).length * 0.75}rem`,
              }}
            >
              {category.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={status}
        onValueChange={(value) => setStatus(value as ProductStatus)}
      >
        <SelectTrigger
          aria-label="Filtrar por estado"
          className="bg-card min-w-0 flex-1 data-[size=default]:h-9 sm:w-36 sm:flex-none"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectItem value="all">Todos</SelectItem>
          <SelectItem value="active">Visibles</SelectItem>
          <SelectItem value="paused">Pausados</SelectItem>
        </SelectContent>
      </Select>

      <ViewToggle className="ml-auto" />
    </div>
  );
}
