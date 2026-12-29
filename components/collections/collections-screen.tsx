"use client";

import { useEffect } from "react";
import { CircleAlert, Layers, Plus, SearchX } from "lucide-react";

import { CollectionCard } from "@/components/collections/collection-card";
import { CollectionDialogs } from "@/components/collections/collection-dialogs";
import { SelectionBar } from "@/components/products/selection-bar";
import { EmptyState } from "@/components/shared/empty-state";
import { SearchInput } from "@/components/shared/search-input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCollections } from "@/lib/queries/collections";
import { useCollectionsStore } from "@/lib/stores/collections-store";
import { plain } from "@/lib/utils/category-tree";
import { plural } from "@/lib/utils/format";

export function CollectionsScreen() {
  const {
    search,
    selectedIds,
    setSearch,
    clearSelected,
    setEditing,
    setDeletingIds,
  } = useCollectionsStore();
  const { data: collections, isError, isFetching, refetch } = useCollections();
  const visible = (collections ?? []).filter(({ name }) =>
    plain(name).includes(plain(search)),
  );
  const empty = collections?.length === 0;

  useEffect(() => clearSelected, [clearSelected]);

  return (
    <>
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Colecciones
          </h1>
          <p className="text-muted-foreground mt-0.5 min-h-5 text-sm">
            {collections &&
              plural(collections.length, "colección", "colecciones")}
          </p>
        </div>
        {collections && !empty && (
          <Button
            size="lg"
            className="px-3.5 font-bold"
            onClick={() => setEditing("new")}
          >
            <Plus /> Nueva colección
          </Button>
        )}
      </div>

      {isError ? (
        <EmptyState
          icon={CircleAlert}
          title="No pudimos cargar tus colecciones"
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
      ) : !collections ? (
        <div role="status">
          <span className="sr-only">Cargando colecciones</span>
          <Skeleton className="mb-6 h-9 w-72 max-w-full" />
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:gap-7 xl:grid-cols-4">
            {[1, 2, 3, 4].map((card) => (
              <Skeleton key={card} className="aspect-[4/5] rounded-xl" />
            ))}
          </div>
        </div>
      ) : empty ? (
        <EmptyState
          icon={Layers}
          title="Todavía no tienes colecciones"
          description="Agrupa productos por temporada, oferta o tema y comparte todo con un solo enlace."
        >
          <Button onClick={() => setEditing("new")}>
            <Plus /> Crear mi primera colección
          </Button>
        </EmptyState>
      ) : (
        <>
          <SearchInput
            label="Buscar colección"
            placeholder="Buscar colección…"
            value={search}
            onChange={setSearch}
            className="mb-6 sm:max-w-xs"
          />
          {visible.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="Ninguna colección coincide"
              description="Prueba con otro nombre."
            >
              <Button variant="outline" onClick={() => setSearch("")}>
                Borrar búsqueda
              </Button>
            </EmptyState>
          ) : (
            <ul className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:gap-7 xl:grid-cols-4">
              {visible.map((collection) => (
                <CollectionCard key={collection.id} collection={collection} />
              ))}
            </ul>
          )}
        </>
      )}

      <SelectionBar
        label="Colecciones seleccionadas"
        count={selectedIds.length}
        onClear={clearSelected}
        onDelete={() => setDeletingIds(selectedIds)}
      />
      <CollectionDialogs collections={collections ?? []} />
    </>
  );
}
