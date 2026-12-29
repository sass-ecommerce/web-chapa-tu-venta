"use client";

import { useState } from "react";
import { CircleAlert, PackagePlus, X } from "lucide-react";
import { toast } from "sonner";

import { ProductsPagination } from "@/components/products/products-pagination";
import { ProductsSkeleton } from "@/components/products/products-skeleton";
import { ProductsView } from "@/components/products/products-view";
import { SelectionBar } from "@/components/products/selection-bar";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import {
  useAddCollectionProducts,
  useCollectionProducts,
  useRemoveCollectionProducts,
} from "@/lib/queries/collections";
import { plural } from "@/lib/utils/format";
import { cn } from "@/lib/utils/utils";

export function CollectionProducts({ id }: { id: string }) {
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const { data, isError, isFetching, isPlaceholderData, refetch } =
    useCollectionProducts(id, page);
  const removeMutation = useRemoveCollectionProducts(id);
  const addMutation = useAddCollectionProducts(id);

  const changePage = (next: number) => {
    setPage(next);
    setSelectedIds([]);
  };

  // Sin confirmación: no se pierde nada y se puede deshacer.
  const remove = (ids: string[]) =>
    removeMutation.mutate(ids, {
      onSuccess: () => {
        if (page > 1 && ids.length === data?.products.length) setPage(page - 1);
        setSelectedIds([]);
        toast.success(
          `${plural(ids.length, "producto quitado", "productos quitados")} de la colección`,
          {
            action: {
              label: "Deshacer",
              onClick: () =>
                addMutation.mutate(ids, {
                  onError: () =>
                    toast.error("No se pudo deshacer. Agrégalos otra vez."),
                }),
            },
          },
        );
      },
      onError: () => toast.error("No se pudo quitar. Inténtalo de nuevo."),
    });

  if (isError) {
    return (
      <EmptyState
        icon={CircleAlert}
        title="No pudimos cargar sus productos"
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
    );
  }
  if (!data) return <ProductsSkeleton />;
  if (data.meta.total === 0) {
    return (
      <EmptyState
        icon={PackagePlus}
        title="Esta colección está vacía"
        description="Usa “Agregar productos” para elegirlos de tu catálogo."
      />
    );
  }

  return (
    <>
      <div
        className={cn("transition-opacity", isPlaceholderData && "opacity-60")}
      >
        <ProductsView
          products={data.products}
          selectedIds={selectedIds}
          onSelect={setSelectedIds}
          onToggle={(productId) =>
            setSelectedIds((current) =>
              current.includes(productId)
                ? current.filter((selected) => selected !== productId)
                : [...current, productId],
            )
          }
          renderActions={(product) => (
            <Button
              variant="ghost"
              size="icon"
              title="Quitar de la colección"
              aria-label={`Quitar ${product.name} de la colección`}
              disabled={removeMutation.isPending}
              onClick={() => remove([product.id])}
            >
              <X />
            </Button>
          )}
        />
      </div>
      <ProductsPagination meta={data.meta} onPageChange={changePage} />
      <SelectionBar
        label="Productos seleccionados"
        actionLabel="Quitar"
        count={selectedIds.length}
        onClear={() => setSelectedIds([])}
        onDelete={() => remove(selectedIds)}
      />
    </>
  );
}
