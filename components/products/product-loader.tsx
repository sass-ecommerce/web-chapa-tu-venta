"use client";

import Link from "next/link";
import { CircleAlert, PackageX } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useProduct } from "@/lib/queries/products";
import type { Product } from "@/lib/types/product";

/** Carga el producto y resuelve los estados de carga, error y no encontrado. */
export function ProductLoader({
  id,
  children,
}: {
  id: string;
  children: (product: Product) => React.ReactNode;
}) {
  const {
    data: product,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useProduct(id);

  if (product) return children(product);

  if (isPending) {
    return (
      <div role="status">
        <span className="sr-only">Cargando el producto</span>
        <Skeleton className="mb-3 h-5 w-24" />
        <Skeleton className="mb-7 h-8 w-72 max-w-full" />
        <div className="grid gap-8 lg:grid-cols-2">
          <Skeleton className="aspect-square rounded-xl" />
          <div className="space-y-4">
            <Skeleton className="h-10 w-36" />
            <Skeleton className="h-24" />
            <Skeleton className="h-32" />
          </div>
        </div>
      </div>
    );
  }

  return isError ? (
    <EmptyState
      page
      icon={CircleAlert}
      title="No pudimos cargar el producto"
      description="Revisa tu conexión e inténtalo otra vez."
    >
      <Button variant="outline" disabled={isFetching} onClick={() => refetch()}>
        {isFetching ? "Reintentando…" : "Reintentar"}
      </Button>
    </EmptyState>
  ) : (
    <EmptyState
      page
      icon={PackageX}
      title="Este producto no existe"
      description="Puede que lo hayas eliminado o que el enlace esté incompleto."
    >
      <Button asChild>
        <Link href="/products">Ver mis productos</Link>
      </Button>
    </EmptyState>
  );
}
