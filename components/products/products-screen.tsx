"use client";

import { useState } from "react";
import Link from "next/link";
import { CircleAlert, Package, Plus, SearchX } from "lucide-react";
import { toast } from "sonner";

import { ProductActions } from "@/components/products/product-actions";
import { DeleteProductsDialog } from "@/components/products/delete-products-dialog";
import { ProductsPagination } from "@/components/products/products-pagination";
import { ProductsSkeleton } from "@/components/products/products-skeleton";
import { ProductsToolbar } from "@/components/products/products-toolbar";
import { ProductsView } from "@/components/products/products-view";
import { SelectionBar } from "@/components/products/selection-bar";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { PRODUCTS_PAGE_SIZE } from "@/lib/config/constants";
import { useDebouncedValue } from "@/lib/hooks/use-debounced-value";
import { useDeleteProducts, useProductsPage } from "@/lib/queries/products";
import { useProductsStore } from "@/lib/stores/products-store";
import { plural } from "@/lib/utils/format";
import { cn } from "@/lib/utils/utils";

export function ProductsScreen() {
  const {
    search,
    categoryId,
    status,
    page,
    selectedIds,
    setPage,
    setSelected,
    toggleSelected,
    clearFilters,
  } = useProductsStore();
  const [idsToDelete, setIdsToDelete] = useState<string[]>([]);
  const deleteMutation = useDeleteProducts();

  const name = useDebouncedValue(search.trim());
  const query = useProductsPage({
    page,
    limit: PRODUCTS_PAGE_SIZE,
    name: name || undefined,
    categoryId: categoryId ?? undefined,
    isActive: status === "all" ? undefined : status === "active",
  });
  const { data, isError, isPlaceholderData, refetch, isFetching } = query;
  const products = data?.products ?? [];
  const filtered = search !== "" || categoryId !== null || status !== "all";
  // Al quitar un filtro, por un momento siguen los resultados anteriores.
  const emptyStore =
    data?.meta.total === 0 && !filtered && name === "" && !isPlaceholderData;

  const confirmDelete = () =>
    deleteMutation.mutate(idsToDelete, {
      onSuccess: () => {
        // Si se borró todo lo visible, esa página ya no existe.
        if (page > 1 && idsToDelete.length === products.length) {
          setPage(page - 1);
        }
        setSelected([]);
        setIdsToDelete([]);
        toast.success(
          idsToDelete.length === 1
            ? "Producto eliminado"
            : `${idsToDelete.length} productos eliminados`,
        );
      },
      onError: ({ message }) => toast.error(message),
    });

  return (
    <>
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Productos</h1>
          <p className="text-muted-foreground mt-0.5 min-h-5 text-sm">
            {data &&
              `${plural(data.meta.total, "producto", "productos")}${filtered ? " con estos filtros" : ""}`}
          </p>
        </div>
        {!emptyStore && (
          <Button asChild size="lg" className="px-3.5 font-bold">
            <Link href="/products/new">
              <Plus /> Crear producto
            </Link>
          </Button>
        )}
      </div>

      {isError ? (
        <EmptyState
          icon={CircleAlert}
          title="No pudimos cargar tus productos"
          description="Revisa tu conexión e inténtalo otra vez. Tu catálogo sigue guardado."
        >
          <Button
            variant="outline"
            disabled={isFetching}
            onClick={() => refetch()}
          >
            {isFetching ? "Reintentando…" : "Reintentar"}
          </Button>
        </EmptyState>
      ) : emptyStore ? (
        <EmptyState
          icon={Package}
          title="Tu tienda todavía está vacía"
          description="Crea tu primer producto y aparecerá en tu tienda en unos segundos."
        >
          <Button asChild>
            <Link href="/products/new">
              <Plus /> Crear mi primer producto
            </Link>
          </Button>
        </EmptyState>
      ) : (
        <>
          <ProductsToolbar />
          {!data ? (
            <ProductsSkeleton />
          ) : products.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="Ningún producto coincide"
              description="Prueba con otro nombre o quita los filtros."
            >
              <Button variant="outline" onClick={clearFilters}>
                Quitar filtros
              </Button>
            </EmptyState>
          ) : (
            <div
              className={cn(
                "transition-opacity",
                isPlaceholderData && "opacity-60",
              )}
            >
              <ProductsView
                products={products}
                selectedIds={selectedIds}
                onToggle={toggleSelected}
                onSelect={setSelected}
                renderActions={(product) => (
                  <ProductActions
                    product={product}
                    onDelete={() => setIdsToDelete([product.id])}
                  />
                )}
              />
              <ProductsPagination meta={data.meta} onPageChange={setPage} />
            </div>
          )}
        </>
      )}

      <SelectionBar
        label="Productos seleccionados"
        count={selectedIds.length}
        onClear={() => setSelected([])}
        onDelete={() => setIdsToDelete(selectedIds)}
      />
      <DeleteProductsDialog
        products={products.filter(({ id }) => idsToDelete.includes(id))}
        open={idsToDelete.length > 0}
        pending={deleteMutation.isPending}
        onCancel={() => setIdsToDelete([])}
        onConfirm={confirmDelete}
      />
    </>
  );
}
