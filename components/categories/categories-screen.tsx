"use client";

import { useEffect } from "react";
import { CircleAlert, Plus, SearchX, Tag } from "lucide-react";

import { CategoryTree } from "@/components/categories/category-tree";
import { DeleteCategoryDialog } from "@/components/categories/delete-category-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { SearchInput } from "@/components/shared/search-input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCategories } from "@/lib/queries/categories";
import { useCategoriesStore } from "@/lib/stores/categories-store";
import { searchCategories } from "@/lib/utils/category-tree";
import { plural } from "@/lib/utils/format";

export function CategoriesScreen() {
  const {
    search,
    draft,
    collapsedIds,
    deletingId,
    setSearch,
    setCollapsed,
    startCreate,
    clearDraft,
    setDeletingId,
  } = useCategoriesStore();
  const { data: categories, isError, isFetching, refetch } = useCategories();

  // Al salir no queda una fila a medio escribir para la próxima visita.
  useEffect(() => clearDraft, [clearDraft]);

  const visible = searchCategories(categories ?? [], search);
  const parents = (categories ?? []).filter(
    ({ childrenCount }) => childrenCount > 0,
  );
  const deleting = categories?.find(({ id }) => id === deletingId);
  const empty = categories?.length === 0 && draft === null;
  const anyOpen = parents.some(({ id }) => !collapsedIds.includes(id));

  return (
    <>
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Categorías</h1>
          <p className="text-muted-foreground mt-0.5 min-h-5 text-sm">
            {categories && plural(categories.length, "categoría", "categorías")}
          </p>
        </div>
        {categories && !empty && (
          <Button
            size="lg"
            className="px-3.5 font-bold"
            onClick={() => startCreate(null)}
          >
            <Plus /> Nueva categoría
          </Button>
        )}
      </div>

      {isError ? (
        <EmptyState
          icon={CircleAlert}
          title="No pudimos cargar tus categorías"
          description="Revisa tu conexión e inténtalo otra vez."
        >
          <Button
            variant="outline"
            disabled={isFetching}
            onClick={() => refetch()}
          >
            {isFetching ? "Reintentando…" : "Reintentar"}
          </Button>
        </EmptyState>
      ) : !categories ? (
        <div role="status">
          <span className="sr-only">Cargando categorías</span>
          <Skeleton className="mb-4 h-9 w-72 max-w-full" />
          <Skeleton className="h-72 rounded-xl" />
        </div>
      ) : empty ? (
        <EmptyState
          icon={Tag}
          title="Todavía no tienes categorías"
          description="Ordenan tu catálogo y cada producto necesita una. Empieza por las más generales."
        >
          <Button onClick={() => startCreate(null)}>
            <Plus /> Crear mi primera categoría
          </Button>
        </EmptyState>
      ) : (
        <>
          {categories.length > 0 && (
            <div className="mb-4 flex items-center gap-2">
              <SearchInput
                label="Buscar categoría"
                placeholder="Buscar categoría…"
                value={search}
                onChange={setSearch}
                className="flex-1 sm:max-w-xs"
              />
              {parents.length > 0 && !search && (
                <Button
                  variant="ghost"
                  className="ml-auto"
                  onClick={() =>
                    setCollapsed(anyOpen ? parents.map(({ id }) => id) : [])
                  }
                >
                  {anyOpen ? "Cerrar todas" : "Abrir todas"}
                </Button>
              )}
            </div>
          )}
          {search && visible.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="Ninguna categoría coincide"
              description="Prueba con otro nombre."
            >
              <Button variant="outline" onClick={() => setSearch("")}>
                Borrar búsqueda
              </Button>
            </EmptyState>
          ) : (
            <CategoryTree all={categories} visible={visible} />
          )}
        </>
      )}

      {deleting && (
        <DeleteCategoryDialog
          category={deleting}
          onClose={() => setDeletingId(null)}
        />
      )}
    </>
  );
}
